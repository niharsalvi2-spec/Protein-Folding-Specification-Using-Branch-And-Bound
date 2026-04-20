import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());

const DIRS = [{x:0, y:1}, {x:1, y:0}, {x:0, y:-1}, {x:-1, y:0}];
const DIR_NAMES = ['D','R','U','L'];

function getHHContacts(path, seq) {
    let contacts = [];
    for(let i=0;i<path.length;i++){
        if(seq[i]!=='H')continue;
        for(let j=i+1;j<path.length;j++){
            if(seq[j]!=='H')continue;
            if(Math.abs(i-j)===1)continue;
            if(Math.abs(path[i].x-path[j].x)+Math.abs(path[i].y-path[j].y)===1){
                contacts.push([i,j]);
            }
        }
    }
    return contacts;
}

app.get('/api/solve', (req, res) => {
    let seq = (req.query.seq || "HHPHPHHPH").toUpperCase().replace(/[^HP]/g, '');
    let events = []; 
    let N = seq.length * 2;
    let grid = Array(N).fill(0).map(() => Array(N).fill('.'));
    let best = { score: -1, path: [] };
    let path = [{ x: Math.floor(N/2), y: Math.floor(N/2) }];
    grid[path[0].x][path[0].y] = seq[0];
    
    function dfs(idx, parentIdx, depth, hhSoFar, directionName) {
        let currentPath = path.map(p => ({...p}));
        let contacts = getHHContacts(currentPath, seq).length;
        
        // Push "visit" event to notify frontend that we reached this node
        events.push({
            type: 'visit',
            path: currentPath,
            depth,
            score: contacts,
            parentIdx: parentIdx,
            directionName: directionName,
            bound: hhSoFar + seq.slice(idx).split('').filter(x => x === 'H').length
        });
        
        let nodeIdx = events.length - 1; // event index essentially plays role of node DB id
        
        if (idx === seq.length) {
            if (contacts > best.score) {
                best.score = contacts;
                best.path = path.map(p => ({...p}));
                events.push({ type: 'best', score: best.score, path: best.path, nodeIdx });
            }
            return;
        }

        // B&B Prune check
        let remH = seq.slice(idx).split('').filter(x => x === 'H').length;
        if (best.score !== -1 && hhSoFar + remH <= best.score) {
            events.push({ type: 'prune', depth, nodeIdx });
            return;
        }

        let tried = false;
        for (let d = 0; d < DIRS.length; d++) {
            let nx = path[path.length - 1].x + DIRS[d].x;
            let ny = path[path.length - 1].y + DIRS[d].y;

            if (nx >= 0 && ny >= 0 && nx < N && ny < N && grid[nx][ny] === '.') {
                tried = true;
                grid[nx][ny] = seq[idx];
                path.push({ x: nx, y: ny });
                
                dfs(idx + 1, nodeIdx, depth + 1, contacts, DIR_NAMES[d]);

                path.pop();
                grid[nx][ny] = '.';
            }
        }

        if (!tried) {
            events.push({ type: 'deadend', depth, nodeIdx });
        }
    }

    dfs(1, -1, 1, 0, null);

    res.json({ seq, best, events });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Backend server running on http://localhost:${PORT}`));
