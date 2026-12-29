interface ActionCardProps {
    label: string;
    iconSrc: string;
    onClick: () => void;
    className?: string;
    disabled?: boolean;
}

export function ActionCard({ label, iconSrc, onClick, className = '', disabled = false }: ActionCardProps) {
    return (
        <button
            type="button"
            className={`action-card ${className}`.trim()}
            onClick={onClick}
            disabled={disabled}
        >
            <img src={iconSrc} alt="" className="action-card-icon" />
            <span className="action-card-label">{label}</span>
        </button>
    );
}
