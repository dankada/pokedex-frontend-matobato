import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Detail from './pages/Detail';
import AddPokemon from './pages/AddPokemon';
import EditPokemon from './pages/EditPokemon';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/pokemon/:id" element={<Detail />} />
        <Route path="/add" element={<AddPokemon />} />
        <Route path="/edit/:id" element={<EditPokemon />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;