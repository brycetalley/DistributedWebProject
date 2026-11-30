import { useState } from "react";
import EagleMarketTitle from "./assets/EagleMarketTitle.png";
import "./assets/ChatsReviews.css";

const initialMessages = [
  {
    id: 1,
    from: "maya",
    text: "Hi! Is the calculus book still available?",
    time: "10:14 AM",
  },
  {
    id: 2,
    from: "you",
    text: "Yes! It's in great condition, just a few pages highlighted.",
    time: "10:16 AM",
  },
  {
    id: 3,
    from: "maya",
    text: "Would you take $40? I can meet on campus this week.",
    time: "10:18 AM",
  },
];

const reviews = [
  {
    initials: "JL",
    name: "Jordan L.",
    date: "October 12, 2025",
    text: "Super friendly and the book was exactly as described. Easy meetup!",
  },
  {
    initials: "AM",
    name: "Avery M.",
    date: "September 28, 2025",
    text: "Quick to respond and very reliable. Would buy from again.",
  },
  {
    initials: "SK",
    name: "Sam K.",
    date: "September 3, 2025",
    text: "Great seller, met at the student union and everything went smoothly.",
  },
];

function ChatsReviews({ onNavigate, onLogin }) {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [offerStatus, setOfferStatus] = useState("pending");

  const handleSend = (event) => {
    event.preventDefault();
    const text = draft.trim();

    if (!text) {
      return;
    }

    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: Date.now(),
        from: "you",
        text,
        time: "Just now",
      },
    ]);
    setDraft("");

    if (offerStatus === "countering") {
      setOfferStatus("countered");
    }
  };

  return (
    <main className="chats-page">
      <header className="chats-header">
        <button
          className="chats-brand"
          type="button"
          onClick={() => onNavigate("marketplace")}
          aria-label="EagleMarket marketplace"
        >
          <img src={EagleMarketTitle} alt="EagleMarket" />
        </button>
        <nav className="chats-nav" aria-label="Main navigation">
          <button
            className="chats-nav-link"
            type="button"
            onClick={() => onNavigate("marketplace")}
          >
            Marketplace
          </button>
          <button
            className="chats-nav-link active"
            type="button"
            aria-current="page"
          >
            Chats &amp; reviews
          </button>
          <a className="chats-nav-link" href="#seller-reviews">
            About
          </a>
        </nav>
        <div className="chats-header-actions">
          <button
            className="chats-sell-button"
            type="button"
            onClick={() => onNavigate("marketplace")}
          >
            <span aria-hidden="true">＋</span> Sell an item
          </button>
          <button className="chats-login-button" type="button" onClick={onLogin}>
            Log in
          </button>
        </div>
      </header>

      <section className="chats-content">
        <div className="chats-page-heading">
          <p className="chats-eyebrow">YOUR CAMPUS COMMUNITY</p>
          <h1>Chats &amp; reviews</h1>
          <p>Connect with fellow Eagles and make every campus exchange a good one.</p>
        </div>

        <div className="chats-columns">
          <section className="conversation-card" aria-label="Conversation with Maya R.">
            <header className="conversation-header">
              <div className="buyer-avatar" aria-hidden="true">MR</div>
              <div className="buyer-details">
                <h2>Maya R.</h2>
                <p><span className="online-indicator" /> Georgia Southern student</p>
              </div>
              <div className="buyer-rating" aria-label="4.9 out of 5 stars">
                <span aria-hidden="true">★</span> 4.9
                <small>(12 reviews)</small>
              </div>
              <button
                className="conversation-more"
                type="button"
                aria-label="More conversation options"
              >
                ···
              </button>
            </header>

            <div className="conversation-item">
              <div className="book-thumbnail" aria-hidden="true">📘</div>
              <div>
                <p>ABOUT THIS LISTING</p>
                <h3>Calculus: Early Transcendentals</h3>
                <span>Listed for <strong>$45</strong></span>
              </div>
              <span className="item-condition">Like new</span>
            </div>

            <div className="message-history" aria-live="polite">
              <div className="conversation-date"><span>Today</span></div>
              {messages.map((message) => (
                <article
                  className={`chat-message ${message.from === "you" ? "outgoing" : "incoming"}`}
                  key={message.id}
                >
                  {message.from === "maya" && (
                    <span className="message-avatar" aria-hidden="true">M</span>
                  )}
                  <div className="message-content">
                    <p>{message.text}</p>
                    <time>{message.time}</time>
                  </div>
                </article>
              ))}

              <article className="offer-card">
                <div className="offer-heading">
                  <span className="offer-icon" aria-hidden="true">$</span>
                  <div>
                    <p>OFFER FROM MAYA</p>
                    <h3>$40.00 <small>USD</small></h3>
                  </div>
                  <span className={`offer-status ${offerStatus}`}>
                    {offerStatus === "pending" && "Pending"}
                    {offerStatus === "accepted" && "Accepted"}
                    {offerStatus === "countering" && "Counter drafted"}
                    {offerStatus === "countered" && "Counter sent"}
                  </span>
                </div>
                <div className="offer-meetup">
                  <span aria-hidden="true">⌖</span>
                  <div>
                    <strong>Russell Union</strong>
                    <small>Wednesday · 2:30 PM</small>
                  </div>
                </div>
                {offerStatus === "pending" ? (
                  <div className="offer-actions">
                    <button
                      type="button"
                      className="accept-offer"
                      onClick={() => setOfferStatus("accepted")}
                    >
                      Accept offer
                    </button>
                    <button
                      type="button"
                      className="counter-offer"
                      onClick={() => {
                        setDraft("Would you consider $45?");
                        setOfferStatus("countering");
                      }}
                    >
                      Counter
                    </button>
                  </div>
                ) : (
                  <p className="offer-feedback" role="status">
                    {offerStatus === "accepted" && "You accepted Maya's offer."}
                    {offerStatus === "countering" && "Your counter is ready to send below."}
                    {offerStatus === "countered" && "Your counteroffer was sent."}
                  </p>
                )}
              </article>
            </div>

            <form className="message-composer" onSubmit={handleSend}>
              <label className="visually-hidden" htmlFor="chat-message">
                Write a message to Maya
              </label>
              <input
                id="chat-message"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Write a message..."
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                aria-label="Send message"
              >
                <span aria-hidden="true">↑</span>
              </button>
            </form>
            <p className="composer-note">Keep it friendly. Keep it Eagle.</p>
          </section>

          <aside className="seller-sidebar">
            <section className="reviews-card" id="seller-reviews">
              <div className="reviews-heading">
                <div>
                  <p className="sidebar-eyebrow">SELLER FEEDBACK</p>
                  <h2>Reviews</h2>
                </div>
                <div className="reviews-overall">
                  <strong>4.9</strong>
                  <span aria-label="5 stars">★★★★★</span>
                  <small>12 reviews</small>
                </div>
              </div>
              <div className="review-list">
                {reviews.map((review) => (
                  <article className="review-entry" key={review.initials}>
                    <div className="review-avatar" aria-hidden="true">
                      {review.initials}
                    </div>
                    <div className="review-content">
                      <div className="review-byline">
                        <strong>{review.name}</strong>
                        <time>{review.date}</time>
                      </div>
                      <div className="review-stars" aria-label="5 out of 5 stars">
                        ★★★★★
                      </div>
                      <p>{review.text}</p>
                    </div>
                  </article>
                ))}
              </div>
              <button className="all-reviews-button" type="button">
                View all reviews <span aria-hidden="true">→</span>
              </button>
            </section>

            <aside className="safety-card">
              <div className="safety-icon" aria-hidden="true">✦</div>
              <div>
                <h2>Meet safe, Eagles.</h2>
                <p>
                  Choose a busy, public spot on campus for your exchange. Russell
                  Union is a great place to meet.
                </p>
                <span>YOUR SAFETY MATTERS</span>
              </div>
            </aside>
          </aside>
        </div>
      </section>

      <footer className="chats-footer">
        <span>© 2025 EagleMarket</span>
        <span>Hail Southern! <b aria-hidden="true">✦</b></span>
        <span>Built for the Georgia Southern community</span>
      </footer>
    </main>
  );
}

export default ChatsReviews;