import { createContext, useContext, useState } from 'react';
const Ctx = createContext();

export const SettingsProvider = ({ children }) => {
  const [speed, setSpeed]   = useState(1);
  const [volume, setVolume] = useState(1);
  const [voice, setVoice]   = useState('en-US-natalie');
  return (
    <Ctx.Provider value={{ speed, setSpeed, volume, setVolume, voice, setVoice }}>
      {children}
    </Ctx.Provider>
  );
};
export const useSettings = () => useContext(Ctx);