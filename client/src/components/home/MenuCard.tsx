interface MenuCardProps {
    label: string;
    iconSrc: string;
    onClick: () => void;
    className?: string;
    disabled?: boolean;
}

export function MenuCard({ label, iconSrc, onClick, className = '', disabled = false }: MenuCardProps) {
    return (
        <button
            type="button"
            className={`menu-card ${className}`.trim()}
            onClick={onClick}
            disabled={disabled}
        >
            <img src={iconSrc} alt="" className="menu-card-icon" />
            <span className="menu-card-label">{label}</span>
        </button>
    );
}
