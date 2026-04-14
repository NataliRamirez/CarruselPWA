const CLIENT_ID = '846044939599-pfa1mn1iqv29t8b3ofaraf6p0hvnh7tc.apps.googleusercontent.com';
const FOLDER_ID = '1HXfU5WyzGmjP8X7zHmVHmf_hla3dUYP_';

let tokenClient = null;
let images = [];
let currentIndex = 0;

function iniciarGoogleSDK() {
    tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/drive.readonly',
        callback: (res) => {
            if (res.access_token) {
                iniciarApp(res.access_token);
            }
        }
    });

    document.getElementById('auth-btn').onclick = () => {
        tokenClient.requestAccessToken();
    };
}

async function iniciarApp(token) {
    document.getElementById('fondo-inicial').style.display = 'none';
    document.getElementById('bar-controles').style.display = 'none';
    document.getElementById('card-fotos').style.display = 'flex';

    const url = `https://www.googleapis.com/drive/v3/files?q='${FOLDER_ID}'+in+parents+and+mimeType+contains+'image/'&fields=files(id,name)`;

    const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
    });

    const data = await res.json();
    images = data.files;

    if (images && images.length > 0) {
        currentIndex = 0;
        await mostrarImagen(images[currentIndex].id, token);

        const img = document.getElementById('image-container');
        img.classList.add('fade', 'show');

        setInterval(() => cambiarFoto(token), 6000);
    }
}

function cambiarFoto(token) {
    if (images.length === 0) return;
    currentIndex = (currentIndex + 1) % images.length;
    mostrarImagen(images[currentIndex].id, token);
}

async function mostrarImagen(id, token) {
    const response = await fetch(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`, {
        headers: { Authorization: `Bearer ${token}` }
    });

    const blob = await response.blob();
    const imageUrl = URL.createObjectURL(blob);

    const img = document.getElementById('image-container');
    const bg = document.getElementById('background-blur');

    img.classList.remove('show');
    img.style.opacity = '0';

    setTimeout(() => {
        img.src = imageUrl;
        bg.style.backgroundImage = `url(${imageUrl})`;
        img.classList.add('fade', 'show');
        img.style.opacity = '1';
    }, 300);
}

window.onload = () => {
    if (typeof google !== 'undefined') {
        iniciarGoogleSDK();
    }
};

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
        .then(() => console.log("SW registrado"))
        .catch(err => console.error(err));
}