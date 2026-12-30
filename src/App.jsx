import { useEffect, useState } from "react";
import "./index.css";

const API = "https://public-api.wordpress.com/wp/v2/sites/lekkinest.wordpress.com/pages?_embed";

export default function App() {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState("Loading...");

  useEffect(() => {
    fetch(API)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => {
        setPosts(data);
        setStatus("");
      })
      .catch(() => setStatus("Could not load properties."));
  }, []);

  return (
    <main>
      <h1>LekkiNest</h1>
      <p>{status}</p>
      <div className="grid">
      {posts.map(post => {
        const image = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
        return (
          <article className="card" key={post.id}>
            {image ? <img className="photo" src={image} alt="" /> : <div className="photo" />}
            <div className="body">
            <h2 dangerouslySetInnerHTML={{ __html: post.title.rendered }} />
            <div dangerouslySetInnerHTML={{ __html: post.content.rendered }} />
            </div>
          </article>
        );
      })}
      </div>
    </main>
  );
}
