
import "./home.css";

function Home() {
  return (
    <div className="home">
      <div className="header">
      <h1>Welcome to RideShare!</h1>
        <p>Your go-to platform for sharing rides and connecting with fellow travelers. Whether you're looking for a ride or offering one, RideShare makes it easy to find and share rides in your area. Join our community today and start sharing the journey!</p>
      </div>
      <div className="actions">
        <div>
          <a href="/request-ride" className="request-ride">Request a Ride</a>
        </div>
        <div>
          <a href="/post-ride" className="post-ride">Post a Ride</a>
        </div>
        <div>
          <a href="/bookings" className="bookings">My Ride Bookings</a>
        </div>
        <div>
          <a href="/all-rides" className="all-rides">All Rides</a>
        </div>
      </div>
    </div>
  );
}

export default Home;