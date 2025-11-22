import { BrowserRouter, Routes, Route } from "react-router-dom";
import { PortfolioSelection } from "./pages/PortfolioSelection";
import { ChatInterface } from "./pages/ChatInterface";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PortfolioSelection />} />
        <Route path="/chat/:userId" element={<ChatInterface />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
