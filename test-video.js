import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const videoDir = path.join(process.cwd(), '视频资源');
const videoFile = path.join(videoDir, '3D 建模图片制作.mp4');

console.log('Checking file system path:', videoFile);

if (fs.existsSync(videoFile)) {
    console.log('File exists on disk.');
} else {
    console.log('File NOT found on disk.');
}

// Test fetching from server
const encodedPath = encodeURIComponent('视频资源') + '/' + encodeURIComponent('3D 建模图片制作.mp4');
// Note: URLs don't encode the slash typically in this context, but path parts.
// Browser requests: /%E8%A7%86%E9%A2%91%E8%B5%84%E6%BA%90/3D%20%E5%BB%BA%E6%A8%A1%E5%9B%BE%E7%89%87%E5%88%B6%E4%BD%9C.mp4

const url = `http://localhost:8081/视频资源/3D%20建模图片制作.mp4`;
// Browsers usually encode non-ASCII automatically. 
// Let's try to fetch exactly what we think the browser sends.

console.log('Attempting to fetch:', url);

try {
    const response = await fetch(url);
    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers.get('content-type'));
} catch (error) {
    console.error('Fetch failed:', error);
}
