export function HomeLogo() {
    return (
        <div className="home-logo">
            <div className="home-logo-mark">
                <img src="/home/laurel-wreath.png" alt="" className="home-logo-laurel" />
                <img src="/home/logo.png" alt="Six Hand Bid Euchre" className="home-logo-image" />
            </div>
            <h1 className="home-logo-welcome">Welcome to Six Hand Bid Euchre!</h1>
            <div className="home-logo-divider" aria-hidden="true">
                <span>♠</span>
            </div>
            <p className="home-logo-tagline">A multiplayer, six-player bidding euchre experience.</p>
        </div>
    );
}
