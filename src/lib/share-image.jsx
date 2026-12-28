import { ImageResponse } from "next/og";
import sharp from "sharp";
import { author } from "./site-meta";

async function thumbnail(file, width) {
  const bytes = await sharp(process.cwd() + "/public/folio/" + file)
    .resize(width).jpeg({ quality: 91 }).toBuffer();
  return "data:image/jpeg;base64," + bytes.toString("base64");
}

export async function shareImage({ heading, path }) {
  const art = {
    "/": "graduation-800.webp", "/about": "graduation-800.webp",
    "/work": "alveolar-acinus.webp", "/life": "riverwalk-800.webp",
  }[path];
  const covers = path === "/writing" ? await Promise.all(
    ["echoes-front.png", "imperfections-front.jpg", "memoir-front.jpg"].map(f => thumbnail(f, 320))
  ) : [];
  const photo = art ? await thumbnail(art, 720) : null;
  const album = path.startsWith("/creative-studio/");
  return new ImageResponse(
    <div style={{ display: "flex", alignItems: "center", width: 1200, height: 630, padding: 60, background: "#fffdf7", color: "#17191c" }}>
      <div style={{ display: "flex", flexDirection: "column", height: 494, width: photo || covers.length ? 570 : 1060, justifyContent: "space-between" }}>
        <div style={{ display: "flex", fontSize: 34, color: "#85452d" }}>{author}</div>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: photo || covers.length ? 530 : 980 }}>
          {album && <div style={{ fontSize: 28, marginBottom: 18 }}>Photo journal</div>}
          <div style={{ fontSize: photo || covers.length ? 72 : 92, letterSpacing: -3, lineHeight: 1.06, fontWeight: 700 }}>{heading}</div>
        </div>
        <div style={{ display: "flex", paddingTop: 18, width: 415, borderTop: "2px solid #d9c9b6", fontSize: 25 }}>dalronjrobertson.com</div>
      </div>
      {photo && <img src={photo} width={510} height={510} style={{ objectFit: "cover", objectPosition: "center 30%" }} alt="" />}
      {covers.map((src, i) => <img key={i} src={src} width={160} style={{ marginLeft: 9, marginTop: (i - 1) * 90 }} alt="" />)}
    </div>,
    { width: 1200, height: 630 }
  );
}
