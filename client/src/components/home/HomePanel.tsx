import type { ReactNode } from 'react';

interface HomePanelProps {
    title: string;
    children: ReactNode;
    onClose: () => void;
}

export function HomePanel({ title, children, onClose }: HomePanelProps) {
    return (
        <div className="home-panel-backdrop" onClick={onClose} role="presentation">
            <div
                className="home-panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="home-panel-title"
                onClick={(event) => event.stopPropagation()}
            >
                <h2 id="home-panel-title" className="home-panel-title">{title}</h2>
                <div className="home-panel-body">{children}</div>
            </div>
        </div>
    );
}
