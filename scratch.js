const N = 10;
const DIRS = [{x:0, y:1}, {x:1, y:0}, {x:0, y:-1}, {x:-1, y:0}];
const hpData = {
    seq: "HHPHPHHPH",
    bestScore: -1,
    bestPath: [],
    allSteps: [] // to drive animations
};

function getScore(path, seq) {
    let score = 0;
    const pos = new Map();
    for (let i = 0; i < path.length; i++) pos.set(`${path[i].x},${path[i].y}`, i);
    for (let i = 0; i < path.length; i++) {
        if (seq[i] === 'H') {
            for (let d of DIRS) {
                let nx = path[i].x + d.x;
                let ny = path[i].y + d.y;
                let key = `${nx},${ny}`;
                if (pos.has(key)) {
                    let j = pos.get(key);
                    if (seq[j] === 'H' && Math.abs(i - j) > 1) {
                        score++;
                    }
                }
            }
        }
    }
    return Math.floor(score / 2);
}

function solveHP() {
    console.log("Generating DFS possibilities...");
    let grid = Array(N).fill(0).map(() => Array(N).fill('.'));
    let path = [];
    hpData.allSteps = [];
    hpData.bestScore = -1;
    hpData.bestPath = [];

    let sx = Math.floor(N/2);
    let sy = Math.floor(N/2);
    grid[sx][sy] = hpData.seq[0];
    path.push({x: sx, y: sy});

    let calls = 0;
    function backtrack(index, x, y) {
        calls++;
        if(index === hpData.seq.length) {
            let score = getScore(path, hpData.seq);
            if(score > hpData.bestScore) {
                hpData.bestScore = score;
                hpData.bestPath = path.map(p => ({...p}));
            }
            // hpData.allSteps.push({type: 'score', path: path.map(p => ({...p})), score});
            return;
        }
        for(let d of DIRS) {
            let nx = x + d.x;
            let ny = y + d.y;
            if (nx >= 0 && ny >= 0 && nx < N && ny < N && grid[nx][ny] === '.') {
                grid[nx][ny] = hpData.seq[index];
                path.push({x: nx, y: ny});
                
                // hpData.allSteps.push({type: 'move', path: path.map(p => ({...p}))});
                backtrack(index + 1, nx, ny);

                grid[nx][ny] = '.';
                path.pop();
                // hpData.allSteps.push({type: 'backtrack', path: path.map(p => ({...p}))});
            }
        }
    }
    const start = Date.now();
    backtrack(1, sx, sy);
    console.log(`Generated ${hpData.allSteps.length} simulated steps. Best Score: ${hpData.bestScore}. Calls: ${calls} in ${Date.now() - start}ms`);
}
solveHP();
