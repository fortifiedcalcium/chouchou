import { Mascot } from "@/components/art";

// Temporary start page. Replace it with the Home design (design/screens/DarkHome.png).
export default function Home() {
  return (
    <main className="start">
      <h1 style={{ margin: 0 }}>
        <img src="/logo.svg" alt="Chouchou" width={620} height={196} />
      </h1>
      <Mascot size={140} />
      <p>Meet every member and collect your favorites.</p>
    </main>
  );
}
