import { useState } from "react";
import Login from "./Login";
import SellPage from "./SellPage";
import ChatsReviews from "./ChatsReviews";

function App() {
  const [currentPage, setCurrentPage] = useState("login");

  if (currentPage === "login") {
    return <Login onContinue={() => setCurrentPage("marketplace")} />;
  }

  if (currentPage === "chats") {
    return (
      <ChatsReviews
        onNavigate={setCurrentPage}
        onLogin={() => setCurrentPage("login")}
      />
    );
  }

  return (
    <SellPage
      onNavigate={setCurrentPage}
      onLogin={() => setCurrentPage("login")}
    />
  );
}

export default App;
