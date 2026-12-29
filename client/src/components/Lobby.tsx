import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket } from '../socket';
import type { RoomInfo, GameMode } from '../types';
import { generateRoomCode, getRoomCodeLength } from '@shared/roomCode';
import AVATARS from '../avatars';
import { HomeTable } from './home/HomeTable';
import { HomeLogo } from './home/HomeLogo';
import { HomePanel } from './home/HomePanel';
import { MenuCard } from './home/MenuCard';
import { ActionCard } from './home/ActionCard';
import './Lobby.css';
import './home/Home.css';

type LobbyView =
    | 'main'
    | 'join_code'
    | 'public_rooms'
    | 'spectate_code'
    | 'game_type'
    | 'username'
    | 'tutorial'
    | 'leaderboard';

interface LobbyProps {
    onJoin: (
        roomId: string,
        name: string,
        isPrivate: boolean,
        avatarId?: string,
        gameMode?: GameMode,
        asSpectator?: boolean,
    ) => void;
    defaultName?: string;
    defaultAvatarId?: string;
    userId?: string;
    onLogout?: () => void;
}

export const Lobby: React.FC<LobbyProps> = ({
    onJoin,
    defaultName,
    defaultAvatarId,
    userId,
}) => {
    const navigate = useNavigate();
    const [name, setName] = useState(defaultName || '');
    const [draftName, setDraftName] = useState(defaultName || '');
    const [selectedAvatar] = useState<string>(defaultAvatarId || AVATARS[0].id);
    const [view, setView] = useState<LobbyView>('main');
    const [gameMode, setGameMode] = useState<GameMode>(() => {
        const stored = localStorage.getItem('gameMode');
        return stored === 'MEGA_DRAFT' ? 'MEGA_DRAFT' : 'CLASSIC';
    });
    const [roomCode, setRoomCode] = useState('');
    const [assignedRoom, setAssignedRoom] = useState<string | null>(null);
    const [publicRooms, setPublicRooms] = useState<RoomInfo[]>([]);

    const hasName = Boolean(name.trim());
    const displayName = name.trim() || 'Username';
    const codeLength = getRoomCodeLength(gameMode);

    useEffect(() => {
        localStorage.setItem('gameMode', gameMode);
    }, [gameMode]);

    useEffect(() => {
        socket.on('roomJoined', (roomId) => {
            setAssignedRoom(roomId);
            onJoin(roomId, name.trim(), false, selectedAvatar, gameMode);
        });

        socket.on('roomList', (rooms: RoomInfo[]) => {
            setPublicRooms(rooms);
        });

        return () => {
            socket.off('roomJoined');
            socket.off('roomList');
        };
    }, [name, onJoin, selectedAvatar, gameMode]);

    const fetchRooms = () => {
        socket.connect();
        socket.emit('requestRoomList');
    };

    const persistAvatar = () => {
        localStorage.setItem('avatarId', selectedAvatar);
    };

    const handleQuickJoin = () => {
        if (!name.trim()) return;
        persistAvatar();
        socket.connect();
        socket.emit('joinRandomRoom', name.trim(), selectedAvatar, gameMode);
    };

    const handleCreatePrivate = () => {
        if (!name.trim()) return;
        const newCode = generateRoomCode(gameMode);
        persistAvatar();
        socket.connect();
        onJoin(newCode, name.trim(), true, selectedAvatar, gameMode);
        socket.emit('joinRoom', newCode, name.trim(), true, selectedAvatar, gameMode);
    };

    const handleJoinWithCode = () => {
        if (!name.trim() || !roomCode.trim()) return;
        const code = roomCode.trim().toUpperCase();
        persistAvatar();
        socket.connect();
        onJoin(code, name.trim(), true, selectedAvatar, gameMode);
        socket.emit('joinRoom', code, name.trim(), true, selectedAvatar, gameMode);
    };

    const handleJoinSpecificPublicRoom = (roomId: string) => {
        if (!name.trim()) return;
        persistAvatar();
        socket.connect();
        onJoin(roomId, name.trim(), false, selectedAvatar, gameMode);
        socket.emit('joinRoom', roomId, name.trim(), false, selectedAvatar, gameMode);
    };

    const handleSpectateRoom = (roomId: string, isPrivate: boolean) => {
        if (!name.trim()) return;
        const code = roomId.trim().toUpperCase();
        if (!code) return;
        persistAvatar();
        socket.connect();
        onJoin(code, name.trim(), isPrivate, selectedAvatar, gameMode, true);
        socket.emit('joinAsSpectator', code, name.trim(), selectedAvatar);
    };

    const handleOpenPublicRooms = () => {
        setView('public_rooms');
        fetchRooms();
    };

    const handleOpenProfile = () => {
        if (userId) {
            navigate(`/profile/${userId}`);
            return;
        }
        setView('username');
        setDraftName(name);
    };

    const closePanel = () => setView('main');

    const saveUsername = () => {
        const trimmed = draftName.trim();
        if (!trimmed) return;
        setName(trimmed);
        setView('main');
    };

    return (
        <HomeTable>
            <div className="home-slot-tutorial">
                <MenuCard
                    label="Tutorial"
                    iconSrc="/home/icon-tutorial.png"
                    onClick={() => setView('tutorial')}
                />
            </div>
            <div className="home-slot-leaderboard">
                <MenuCard
                    label="Leaderboard"
                    iconSrc="/home/icon-leaderboard.png"
                    onClick={() => setView('leaderboard')}
                />
            </div>
            <div className="home-slot-gametype">
                <MenuCard
                    label="Game Type"
                    iconSrc="/home/icon-gametype.png"
                    onClick={() => setView('game_type')}
                />
            </div>
            <div className="home-slot-profile">
                <MenuCard
                    label="Profile"
                    iconSrc="/home/icon-profile.png"
                    onClick={handleOpenProfile}
                />
            </div>
            <div className="home-slot-logo">
                <HomeLogo />
            </div>
            <div className="home-slot-username">
                <MenuCard
                    label={displayName}
                    iconSrc="/home/icon-username.png"
                    onClick={() => {
                        setDraftName(name);
                        setView('username');
                    }}
                />
            </div>

            {assignedRoom && (
                <p className="home-assigned-room">
                    Assigned to room: <strong>{assignedRoom}</strong>
                </p>
            )}

            <div className="home-slot-actions">
                <div className="home-actions">
                    <ActionCard
                        label="Quick Play"
                        iconSrc="/home/icon-quickplay.png"
                        onClick={handleQuickJoin}
                        disabled={!hasName}
                    />
                    <ActionCard
                        label="Browse Games"
                        iconSrc="/home/icon-browse.png"
                        onClick={handleOpenPublicRooms}
                        disabled={!hasName}
                    />
                    <ActionCard
                        label="Create Game"
                        iconSrc="/home/icon-create.png"
                        onClick={handleCreatePrivate}
                        disabled={!hasName}
                    />
                    <ActionCard
                        label="Join with Code"
                        iconSrc="/home/icon-join.png"
                        onClick={() => setView('join_code')}
                        disabled={!hasName}
                    />
                    <ActionCard
                        label="Spectate"
                        iconSrc="/home/icon-spectate.png"
                        onClick={() => setView('spectate_code')}
                        disabled={!hasName}
                    />
                </div>
            </div>

            {view === 'join_code' && (
                <HomePanel title="Join with Code" onClose={closePanel}>
                    <p className="home-panel-copy">Enter a room code to join a private game.</p>
                    <input
                        className="code-input"
                        placeholder={`${codeLength}-digit code`}
                        value={roomCode}
                        onChange={e => setRoomCode(e.target.value.replace(/\D/g, '').slice(0, codeLength))}
                        maxLength={codeLength}
                        inputMode="numeric"
                    />
                    <div className="home-panel-actions">
                        <button type="button" className="home-panel-back" onClick={closePanel}>Back</button>
                        <button
                            type="button"
                            className="home-panel-btn"
                            onClick={handleJoinWithCode}
                            disabled={!hasName || !roomCode}
                        >
                            Join Game
                        </button>
                    </div>
                </HomePanel>
            )}

            {view === 'public_rooms' && (
                <HomePanel title="Browse Games" onClose={closePanel}>
                    <div className="home-rooms-header">
                        <h3>Public Rooms</h3>
                        <button type="button" className="home-refresh-btn" onClick={fetchRooms}>Refresh</button>
                    </div>
                    <div className="home-rooms-list">
                        {publicRooms.length === 0 ? (
                            <p className="home-empty-rooms">No public rooms available. Try Quick Play.</p>
                        ) : (
                            publicRooms.map(r => (
                                <div key={r.roomId} className="home-room-item">
                                    <div>
                                        <span className="home-room-id">Room {r.roomId}</span>
                                        <span className="home-room-meta">
                                            {r.playerCount}/{r.maxPlayers} players · {r.gameMode === 'MEGA_DRAFT' ? 'Mega Draft' : 'Classic'}
                                        </span>
                                    </div>
                                    <div className="home-room-actions">
                                        <button
                                            type="button"
                                            className="home-room-spectate"
                                            onClick={() => handleSpectateRoom(r.roomId, false)}
                                        >
                                            Watch
                                        </button>
                                        <button
                                            type="button"
                                            className="home-room-join"
                                            onClick={() => handleJoinSpecificPublicRoom(r.roomId)}
                                        >
                                            Join
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <div className="home-panel-actions">
                        <button type="button" className="home-panel-back" onClick={closePanel}>Back</button>
                    </div>
                </HomePanel>
            )}

            {view === 'spectate_code' && (
                <HomePanel title="Spectate" onClose={closePanel}>
                    <p className="home-panel-copy">Enter a room code to watch a game. No seat will be taken.</p>
                    <input
                        className="code-input"
                        placeholder={`${codeLength}-digit code`}
                        value={roomCode}
                        onChange={e => setRoomCode(e.target.value.replace(/\D/g, '').slice(0, codeLength))}
                        maxLength={codeLength}
                        inputMode="numeric"
                    />
                    <div className="home-panel-actions">
                        <button type="button" className="home-panel-back" onClick={closePanel}>Back</button>
                        <button
                            type="button"
                            className="home-panel-btn"
                            onClick={() => handleSpectateRoom(roomCode, true)}
                            disabled={!hasName || !roomCode}
                        >
                            Spectate
                        </button>
                    </div>
                </HomePanel>
            )}

            {view === 'game_type' && (
                <HomePanel title="Game Type" onClose={closePanel}>
                    <p className="home-panel-copy">Choose the ruleset used for Quick Play, Create Game, and room codes.</p>
                    <div className="home-mode-options">
                        <button
                            type="button"
                            className={`home-mode-option ${gameMode === 'CLASSIC' ? 'active' : ''}`}
                            onClick={() => {
                                setGameMode('CLASSIC');
                                setRoomCode('');
                            }}
                        >
                            Classic (6P)
                        </button>
                        <button
                            type="button"
                            className={`home-mode-option ${gameMode === 'MEGA_DRAFT' ? 'active' : ''}`}
                            onClick={() => {
                                setGameMode('MEGA_DRAFT');
                                setRoomCode('');
                            }}
                        >
                            Mega Draft (4P)
                        </button>
                    </div>
                    <div className="home-panel-actions">
                        <button type="button" className="home-panel-btn" onClick={closePanel}>Done</button>
                    </div>
                </HomePanel>
            )}

            {view === 'username' && (
                <HomePanel title="Username" onClose={closePanel}>
                    <p className="home-panel-copy">This name is shown to other players at the table.</p>
                    <input
                        className="name-input"
                        placeholder="Enter Your Name"
                        value={draftName}
                        onChange={e => setDraftName(e.target.value)}
                    />
                    <div className="home-panel-actions">
                        <button type="button" className="home-panel-back" onClick={closePanel}>Back</button>
                        <button
                            type="button"
                            className="home-panel-btn"
                            onClick={saveUsername}
                            disabled={!draftName.trim()}
                        >
                            Save
                        </button>
                    </div>
                </HomePanel>
            )}

            {view === 'tutorial' && (
                <HomePanel title="Tutorial" onClose={closePanel}>
                    <p className="home-panel-copy">The tutorial is coming soon. It will explain how to play Classic and Mega Draft.</p>
                    <div className="home-panel-actions">
                        <button type="button" className="home-panel-btn" onClick={closePanel}>Back</button>
                    </div>
                </HomePanel>
            )}

            {view === 'leaderboard' && (
                <HomePanel title="Leaderboard" onClose={closePanel}>
                    <p className="home-panel-copy">The leaderboard is coming soon. Rankings will appear here once stats are available.</p>
                    <div className="home-panel-actions">
                        <button type="button" className="home-panel-btn" onClick={closePanel}>Back</button>
                    </div>
                </HomePanel>
            )}
        </HomeTable>
    );
};
