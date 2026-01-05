class EnigmaMachine {
    constructor(password) {
        this.abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,!?@#%&*()-+=:;/àèéìòùÀÈÉÌÒÙ \n";
        this.password = password;
        this.reflector = [];
        this.generateReflector();
    }

    generateReflector() {
        let seed = 0;
        for (let i = 0; i < this.password.length; i++) seed += this.password.charCodeAt(i) * (i + 1);
        let available = [...Array(this.abc.length).keys()];
        let reflectorMap = new Array(this.abc.length);
        let pseudoRandom = () => {
            seed = (seed * 9301 + 49297) % 233280;
            return seed / 233280;
        };
        while (available.length > 1) {
            let i = Math.floor(pseudoRandom() * available.length);
            let a = available.splice(i, 1)[0];
            let j = Math.floor(pseudoRandom() * available.length);
            let b = available.splice(j, 1)[0];
            reflectorMap[a] = b;
            reflectorMap[b] = a;
        }
        if (available.length > 0) reflectorMap[available[0]] = available[0];
        this.reflector = reflectorMap;
    }

    process(text) {
        let passShift = 0;
        for (let i = 0; i < this.password.length; i++) passShift += this.password.charCodeAt(i);
        return text.split('').map((char, pos) => {
            let index = this.abc.indexOf(char);
            if (index === -1) return char;
            let currentShift = (passShift + pos) % this.abc.length;
            let shiftedIndex = (index + currentShift) % this.abc.length;
            let reflectedIndex = this.reflector[shiftedIndex];
            let finalIndex = (reflectedIndex - currentShift + this.abc.length) % this.abc.length;
            return this.abc[finalIndex];
        }).join('');
    }
}

let machine = null;
const db = JSON.parse(localStorage.getItem('enigma_db') || '{"sole2":true}');

function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

document.getElementById('btn-enter').onclick = () => {
    let key = document.getElementById('key-input').value;
    if (db[key]) {
        machine = new EnigmaMachine(key);
        showScreen('screen-app');
    } else { alert("Chiave inesistente!"); }
};

function setMode(mode) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.getElementById('input-text').value = "";
    document.getElementById('output-text').value = "";
    if(mode === 'cripto') {
        document.getElementById('tab-cripto').classList.add('active');
        document.getElementById('label-top').innerText = "Testo da criptare";
        document.getElementById('label-bottom').innerText = "Testo criptato";
    } else {
        document.getElementById('tab-decripto').classList.add('active');
        document.getElementById('label-top').innerText = "Testo criptato";
        document.getElementById('label-bottom').innerText = "Testo decriptato";
    }
}

document.getElementById('tab-cripto').onclick = () => setMode('cripto');
document.getElementById('tab-decripto').onclick = () => setMode('decripto');

document.getElementById('input-text').oninput = (e) => {
    if (machine) { document.getElementById('output-text').value = machine.process(e.target.value); }
};

function clearInput() { 
    document.getElementById('input-text').value = ""; 
    document.getElementById('output-text').value = ""; 
}

async function copyOutput() {
    const val = document.getElementById('output-text').value;
    if(!val) return;
    await navigator.clipboard.writeText(val);
    alert("Copiato!");
}

document.getElementById('btn-create-key').onclick = () => document.getElementById('popup-overlay').style.display = 'flex';
document.getElementById('btn-close-popup').onclick = () => document.getElementById('popup-overlay').style.display = 'none';
document.getElementById('btn-confirm-new').onclick = () => {
    let k1 = document.getElementById('new-key').value;
    let k2 = document.getElementById('confirm-key').value;
    if (k1 === k2 && k1 !== "" && !db[k1]) {
        db[k1] = true;
        localStorage.setItem('enigma_db', JSON.stringify(db));
        alert("Chiave creata!");
        document.getElementById('popup-overlay').style.display = 'none';
    } else { alert("Errore: chiavi diverse o già esistente."); }
};