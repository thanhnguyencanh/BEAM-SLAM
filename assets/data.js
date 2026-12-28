// Numbers from the manuscript (IEEE Sensors Journal submission, Tables I to V and Sec. V-B). null = not reported.
window.BM = {
  // Peak GPU memory on Replica room0, one 16 GB RTX 5080 (Table I and Sec. V-B). psnr: Table II.
  memory: [
    { method: "SGS-SLAM", alloc: 12.67, res: 14.76, frames: 1294, note: "runs out of memory at frame 1294 of 2000, so the value is its peak before the failure", psnr: 34.66 },
    { method: "SplaTAM", alloc: 8.86, res: 10.04, frames: 2000, note: "no semantic images, 12.5 MiB keyframes", psnr: 34.11 },
    { method: "DNS-SLAM", alloc: 2.70, res: 4.80, frames: 2000, note: "fixed-size hash grid, keyframes in host memory", psnr: 22.96 },
    { method: "SNI-SLAM", alloc: 4.25, res: 6.43, frames: 2000, note: "fixed-size feature planes, keyframes in host memory", psnr: 29.43 },
    { method: "BEAM-SLAM", alloc: 5.42, res: 6.70, frames: 2000, note: "keyframe archive, all 2000 frames", psnr: 34.31 }
  ],
  // Table I: SGS-SLAM vs BEAM-SLAM on room0 [frames, alloc, reserved, keyframes GiB]
  table1: [
    { variant: "SGS-SLAM, 16 GB", vals: ["1294, OOM", 12.67, 14.76, 6.30] },
    { variant: "SGS-SLAM, 16 GB, allocator", vals: ["1333, OOM", 11.69, 14.75, 6.49] },
    { variant: "BEAM-SLAM", vals: ["2000", 5.42, 6.70, 0.02] }
  ],
  // Table II: accuracy on Replica [PSNR, MS-SSIM, LPIPS, depth L1 cm, ATE cm, mIoU %]; baselines are published values
  acc: [
    { method: "DNS-SLAM", vals: [22.96, 0.963, 0.119, 3.16, 0.45, 84.77] },
    { method: "SNI-SLAM", vals: [29.43, 0.935, 0.235, 0.77, 0.46, 87.41] },
    { method: "SplaTAM", vals: [34.11, 0.970, 0.100, 0.53, 0.36, null] },
    { method: "SGS-SLAM", vals: [34.66, 0.973, 0.096, 0.36, 0.41, 92.72] },
    { method: "BEAM-SLAM", vals: [34.31, 0.971, 0.099, 0.70, 0.40, 91.93] }
  ],
  // Table III: per scene [PSNR, MS-SSIM, LPIPS, L1, ATE, mIoU, Alloc GiB, FPS, Gaussians M]
  scenes: [
    ["room0", 33.31, 0.979, 0.068, 0.50, 0.34, 91.66, 5.42, 0.141, 4.96],
    ["room1", 33.94, 0.970, 0.097, 0.44, 0.44, 92.37, 7.51, 0.108, 6.66],
    ["room2", 35.08, 0.983, 0.074, 0.57, 0.27, 91.62, 6.27, 0.112, 5.59],
    ["office0", 38.70, 0.983, 0.083, 0.37, 0.61, 92.07, 6.52, 0.113, 6.09],
    ["office1", 39.43, 0.983, 0.094, 0.29, 0.22, 95.10, 6.01, 0.127, 5.55],
    ["office2", 32.05, 0.967, 0.100, 0.67, 0.33, 90.62, 4.89, 0.150, 4.42],
    ["office3", 29.99, 0.950, 0.118, 1.42, 0.36, 84.36, 5.87, 0.141, 5.12],
    ["office4", 31.99, 0.948, 0.155, 1.36, 0.66, 89.49, 5.95, 0.134, 5.24],
    ["Mean", 34.31, 0.971, 0.099, 0.70, 0.40, 90.91, 6.06, 0.128, 5.45]
  ],
  // Table IV: one map budget added to the archive, mean of room0, room1, office0 [PSNR, LPIPS, L1, ATE, mIoU, Alloc]
  abl: [
    { variant: "Archive", vals: [35.32, 0.083, 0.434, 0.462, 92.03, 6.48] },
    { variant: "+ Adaptive mapping", vals: [35.26, 0.080, 0.430, 0.465, 91.99, 8.20] },
    { variant: "+ Bounded densification", vals: [34.61, 0.091, 0.617, 0.520, 91.43, 5.16] }
  ],
  // Sec. V-E: drop of peak allocation with bounded densification on room0, room1, office0 (%)
  bcgmDrop: [6.4, 30.2, 20.9],
  // Table V: adaptive mapping on room0 frames 0 to 499 [iterations, online s, alloc GiB, PSNR, ATE cm, mIoU %]
  bam: [
    { variant: "Fixed (60)", vals: [30000, 2319.1, 3.35, 36.19, 0.309, 90.88] },
    { variant: "Adaptive", vals: [22695, 1963.5, 3.52, 36.12, 0.281, 90.80] }
  ]
};
