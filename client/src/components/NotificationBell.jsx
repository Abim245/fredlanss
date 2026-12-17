import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getNotifications, markRead } from "../api/notifications";
import { connectSocket } from "../api/socket";

const POLL_MS = 30000;

export default function NotificationBell() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const boxRef = useRef(null);


  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await getNotifications();
        if (!cancelled) {
          setItems(data);
          setError(false);
        }
      } catch {
        if (!cancelled) setError(true);
      }
    }

    load();
    const timer = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const socket = connectSocket();
    
    socket.on("notification", (n) => {
      setItems((prev) =>
        prev.some((x) => x._id === n._id) ? prev : [n, ...prev]
      );
    });
    return () => {
      socket.off("notification");
      socket.disconnect();
    };
  }, []);

  
  useEffect(() => {
    function onClick(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const unread = items.filter((n) => !n.isRead).length;

  async function handleClick(n) {
    setOpen(false);

    if (!n.isRead) {
      // Update the screen first so it feels instant; undo if the backend refuses
      setItems((prev) =>
        prev.map((x) => (x._id === n._id ? { ...x, isRead: true } : x))
      );
      try {
        await markRead(n._id);
      } catch {
        setItems((prev) =>
          prev.map((x) => (x._id === n._id ? { ...x, isRead: false } : x))
        );
      }
    }

    const jobId = n.job?._id ?? n.job;
    if (jobId) navigate(`/jobs/${jobId}`);
  }

  return (
    <div className="relative" ref={boxRef}>
      <button
        onClick={() => setOpen(!open)}
        className="relative rounded-full p-2 text-lg hover:bg-zinc-100"
        aria-label={`Notifications, ${unread} unread`}
      >
        🔔
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-4 top-[4.5rem] z-40 max-h-96 overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-96">
          {error && items.length === 0 && (
            <p className="p-3 text-sm text-red-600">
              Couldn't load notifications.
            </p>
          )}
          {!error && items.length === 0 && (
            <p className="p-3 text-sm text-zinc-500">No notifications yet.</p>
          )}

          {items.map((n) => (
            <button
              key={n._id}
              onClick={() => handleClick(n)}
              className={`block w-full text-left p-3 border-b last:border-b-0 hover:bg-zinc-50 ${
                n.isRead ? "" : "bg-brand-50"
              }`}
            >
              <p className="text-sm text-zinc-900">{n.message}</p>
              <p className="text-xs text-zinc-500 mt-1">
                {new Date(n.createdAt).toLocaleString()}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}