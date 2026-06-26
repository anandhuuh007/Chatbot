import { useEffect, useRef } from 'react';

export function DottedSurface() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Handle resizing
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // 3D Dotted grid settings
    const cols = 55;
    const rows = 45;
    const spacingX = 40; // Spacing between columns in 3D space
    const spacingZ = 30; // Spacing between rows in 3D space
    const amplitude = 45; // Wave height amplitude
    
    // Camera settings
    const cameraDistance = 750;
    const focalLength = 550;
    
    // Pitch (tilt) and Yaw (rotation)
    const pitch = 0.85; // Rotate around X axis (tilt down)
    const yaw = 0.15;   // Rotate around Y axis (slight angle)

    let t = 0; // Time variable

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;

      // Project and collect points
      const points = [];

      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          // Center the grid in 3D space
          const x3d = (c - cols / 2) * spacingX;
          const z3d = (r - rows / 2) * spacingZ;
          
          // Generate wave displacement using crossing sine/cosine waves
          const wave1 = Math.sin(c * 0.14 + t * 1.3) * Math.cos(r * 0.14 + t * 1.3);
          const wave2 = Math.sin(c * 0.07 - t * 0.7) * Math.cos(r * 0.09 + t * 0.9);
          const y3d = (wave1 + wave2) * amplitude;

          // Apply rotation in 3D space
          // 1. Rotate around Y axis (Yaw)
          const cosY = Math.cos(yaw);
          const sinY = Math.sin(yaw);
          let rx = x3d * cosY - z3d * sinY;
          let rz = x3d * sinY + z3d * cosY;
          let ry = y3d;

          // 2. Rotate around X axis (Pitch)
          const cosX = Math.cos(pitch);
          const sinX = Math.sin(pitch);
          const finalY = ry * cosX - rz * sinX;
          const finalZ = ry * sinX + rz * cosX;
          const finalX = rx;

          // Perspective Projection
          const scale = focalLength / (finalZ + cameraDistance);
          const screenX = centerX + finalX * scale;
          // Offset screenY downwards slightly to frame the horizon beautifully
          const screenY = centerY + finalY * scale + height * 0.15;

          // Check if point is in front of camera and on screen
          if (finalZ + cameraDistance > 100 && screenX >= -20 && screenX <= width + 20 && screenY >= -20 && screenY <= height + 20) {
            points.push({
              x: screenX,
              y: screenY,
              z: finalZ,
              scale: scale
            });
          }
        }
      }

      // Sort points by depth (back to front) to render overlaps correctly
      points.sort((a, b) => b.z - a.z);

      // Render points
      points.forEach(pt => {
        // Map depth to opacity (further away is dimmer, closer is brighter)
        const depthPercent = (pt.z + 400) / 900;
        const opacity = Math.max(0.04, Math.min(0.6, 0.65 - depthPercent));
        
        // Base size of dots scaled by perspective
        const dotSize = Math.max(0.4, pt.scale * 1.5);

        // Draw dot
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, dotSize, 0, 2 * Math.PI);
        // Beautiful light-indigo glow color
        ctx.fillStyle = `rgba(129, 140, 248, ${opacity})`;
        ctx.fill();
      });

      // Increment time for next frame animation
      t += 0.012;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      zIndex: -1,
      pointerEvents: 'none',
      background: 'radial-gradient(circle at center, #0a0f1d 0%, #030712 100%)',
      overflow: 'hidden'
    }}>
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%'
        }}
      />
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'radial-gradient(circle at center, transparent 35%, rgba(3, 7, 18, 0.75) 100%)',
        pointerEvents: 'none'
      }} />
    </div>
  );
}
