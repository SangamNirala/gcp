import { useState } from 'react';
import { TopicSelector } from './components/TopicSelector';
import { Chat } from './components/Chat';
import { useStore } from './store/useStore';
import './App.css';

function App() {
  const { currentSessionId } = useStore();

  return (
    <div className="App">
      {currentSessionId ? <Chat /> : <TopicSelector onTopicSelected={() => {}} />}
    </div>
  );
}

export default App;
