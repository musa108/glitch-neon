import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { Web3Provider } from './web3/Web3Provider';
import { HeroBackground } from './components/HeroBackground';
import { LandingPage } from './components/LandingPage';
import { GameInterface } from './components/GameInterface';

import { ErrorBoundary } from './components/ErrorBoundary';

const App = () => {
    const [inGame, setInGame] = React.useState(false);

    return (
        <ErrorBoundary>
            <Web3Provider>
                <main className="relative w-full min-h-screen">
                    {!inGame ? (
                        <>
                            <HeroBackground />
                            <LandingPage onEnter={() => setInGame(true)} />
                        </>
                    ) : (
                        <GameInterface onExit={() => setInGame(false)} />
                    )}
                </main>
            </Web3Provider>
        </ErrorBoundary>
    );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
    <App />
);
