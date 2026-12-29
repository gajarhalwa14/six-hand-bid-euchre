import type { ReactNode } from 'react';

interface HomeTableProps {
    children: ReactNode;
}

export function HomeTable({ children }: HomeTableProps) {
    return (
        <div className="home-table">
            <div className="home-stage">{children}</div>
        </div>
    );
}
