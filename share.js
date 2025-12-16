import { spawn } from 'child_process';
// import fetch from 'node-fetch'; // Built-in fetch used in Node 18+

// Simple password fetcher using public API
console.log('\x1b[36m%s\x1b[0m', 'Initializing Secure Tunnel...');

// Function to get public IP (Password)
const getPassword = async () => {
    try {
        const response = await fetch('https://loca.lt/mytunnelpassword');
        const text = await response.text();
        return text.trim();
    } catch (e) {
        return 'Unknown (Check https://loca.lt/mytunnelpassword)';
    }
};

(async () => {
    const password = await getPassword();
    console.log('\n--------------------------------------------------');
    console.log('\x1b[32m%s\x1b[0m', '  ✅ Tunnel Setup Ready');
    console.log('--------------------------------------------------');
    console.log('  1. Click the link below');
    console.log('  2. Enter this password when asked:');
    console.log('\x1b[44m\x1b[37m%s\x1b[0m', `     ${password}     `);
    console.log('--------------------------------------------------\n');

    // Run localtunnel using spawn for better stability
    const lt = spawn('npx', ['localtunnel', '--port', '8081'], { shell: true });

    lt.stdout.on('data', (data) => {
        console.log(data.toString());
    });

    lt.stderr.on('data', (data) => {
        console.log(data.toString());
    });

    lt.on('close', (code) => {
        console.log(`Tunnel process exited with code ${code}`);
    });
})();
