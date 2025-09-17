
import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { color } from "three/tsl";

export default function App() {
  const mountRef = useRef();
  const textRef = useRef();
  const [text, setText] = useState("Hello World!");
  const [animation, setAnimation] = useState("Wave");
  const [trigger, setTrigger] = useState(false);

  useEffect(() => {
    // --- Three.js Scene ---
    const mount = mountRef.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);

    const camera = new THREE.PerspectiveCamera(
      75,
      mount.clientWidth / mount.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 10;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(10, 10, 10);
    scene.add(ambientLight, dirLight);

    const animate = () => {
      controls.update();
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      mount.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
  if (!textRef.current) return;

  // 1️⃣ Kill any running GSAP tweens
  gsap.killTweensOf("*");

  // 2️⃣ Reset the text container (removes old spans)
  textRef.current.innerHTML = text;

  // 3️⃣ SplitText
  const split = new SplitText(textRef.current, { type: "chars" });
  const chars = split.chars;

  switch (animation) {
    case "Wave":
  const amplitude = 20;    // px height
  const duration = 0.6;    // time for each letter to move up/down
  const delayStep = 0.1;   // stagger between letters

  chars.forEach((c) => gsap.killTweensOf(c)); // clear old tweens

  chars.forEach((c, i) => {
    gsap.fromTo(
      c,
      { y: 0 },
      {
        y: amplitude,       // peak height
        duration: duration / 2,
        ease: "sine.out",
        delay: i * delayStep,
        yoyo: true,
        repeat: 1,          // up and down once
        onComplete: () => gsap.set(c, { y: 0 }), // reset baseline
      }
    );
  });
  break;




    case "Flip":
      chars.forEach((c, i) => {
        gsap.fromTo(
          c,
          { rotationX: 0 },
          {
            rotationX: 360,
            duration: 1,
            repeat: 0,
            delay: i * 0.05,
            ease: "power1.inOut",
          }
        );
      });
      break;

    case "Scramble":
  const letters = chars.map((c) => c.innerText);
  const charsSet = "!@#$%^&*()_+1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  // Sequential scramble left → right
  chars.forEach((c, i) => {
    gsap.to({}, {
      duration: 1, // scramble duration per letter
      delay: i * 0.1, // stagger left → right
      onUpdate: () => {
        c.innerText = charsSet[Math.floor(Math.random() * charsSet.length)];
      },
      onComplete: () => {
        c.innerText = letters[i]; // set back to original
      }
    });
  });
  break;


    default:
      break;
  }
}, [trigger, text]);


  return (
    <div style={{ width: "100%", height: "100vh", position: "relative" }}>
      <div ref={mountRef} style={{ width: "100%", height: "100%" }} />
      <div className="text-container" ref={textRef}>
        {text}
      </div>
      <div
        style={{
          position: "absolute",
          top: 20,
          left: 20,
          zIndex: 10,
          display: "flex",
          gap: "10px",
        }}
      >
        <input
          type="text"
          value={text}
         
          onChange={(e) => setText(e.target.value)}
        />
        <select value={animation} onChange={(e) => setAnimation(e.target.value)}>
          <option value="Wave">Wave</option>
          <option value="Flip">Flip</option>
          <option value="Scramble">Scramble</option>
        </select>
        <button onClick={() => setTrigger((t) => !t)}>Apply</button>
      </div>
    </div>
  );
}



  