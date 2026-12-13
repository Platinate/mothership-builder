import { useState } from 'react';
import { CharacterFormScreen } from './components/CharacterFormScreen';
import { ConfirmationScreen } from './components/ConfirmationScreen';
import { createInitialCharacterData, type CharacterData } from './types/character';

type Screen = 'form' | 'confirmation';

function generateDossierId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `#MS-${num}-FR`;
}

export function App() {
  const [screen, setScreen] = useState<Screen>('form');
  const [character, setCharacter] = useState<CharacterData>(createInitialCharacterData);
  const [dossierId, setDossierId] = useState<string>(generateDossierId);

  const handleReset = () => {
    setCharacter(createInitialCharacterData());
  };

  const handleSubmit = () => {
    setDossierId(generateDossierId());
    setScreen('confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEdit = () => {
    setScreen('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewSheet = () => {
    setCharacter(createInitialCharacterData());
    setScreen('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* CRT Scanline Overlay */}
      <div
        className="crt-scanlines fixed inset-0 pointer-events-none z-50"
        aria-hidden="true"
      />
      {screen === 'form' ? (
        <CharacterFormScreen
          character={character}
          onChange={setCharacter}
          onReset={handleReset}
          onSubmit={handleSubmit}
        />
      ) : (
        <ConfirmationScreen
          character={character}
          dossierId={dossierId}
          onEdit={handleEdit}
          onNewSheet={handleNewSheet}
        />
      )}
    </>
  );
}

export default App;
