import { Routes, Route } from 'react-router-dom';
import EventsPage from './pages/EventsPage';
const App = () => {
  return (
    <Routes>
      <Route path="/" element={<EventsPage />} />
    </Routes>
  );
};
export default App;