import React, { useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import type { AppOutletContext } from '../App';
import AVATARS from '../avatars';
import './Lobby.css';

export const ProfilePage: React.FC = () => {
    const { userId } = useParams();
    const { user, onLogout } = useOutletContext<AppOutletContext>();
    const [selectedAvatar, setSelectedAvatar] = useState(
        () => localStorage.getItem('avatarId') || AVATARS[0].id,
    );
    const currentAvatar = AVATARS.find(a => a.id === selectedAvatar) || AVATARS[0];

    const handleSelectAvatar = (avatarId: string) => {
        setSelectedAvatar(avatarId);
        localStorage.setItem('avatarId', avatarId);
    };

    return (
        <div className="lobby-container">
            <div className="lobby-box">
                <h2 className="room-page-title">Player Profile</h2>
                <p className="room-page-subtitle">
                    {user.displayName}
                </p>
                <p className="room-page-subtitle">
                    Profile stats are coming soon.
                </p>
                <p className="room-page-subtitle">
                    User ID: <strong>{userId}</strong>
                </p>

                <div className="avatar-preview" style={{ background: currentAvatar.bg }}>
                    <span className="avatar-preview-emoji">{currentAvatar.emoji}</span>
                </div>

                <div className="avatar-grid">
                    {AVATARS.map(a => (
                        <button
                            key={a.id}
                            className={`avatar-option ${selectedAvatar === a.id ? 'selected' : ''}`}
                            style={{ background: a.bg }}
                            onClick={() => handleSelectAvatar(a.id)}
                            title={a.label}
                        >
                            <span>{a.emoji}</span>
                        </button>
                    ))}
                </div>

                <Link to="/" className="back-btn room-page-back">
                    Back to Lobby
                </Link>
                <button className="logout-btn profile-logout-btn" onClick={onLogout}>
                    Log Out
                </button>
            </div>
        </div>
    );
};
