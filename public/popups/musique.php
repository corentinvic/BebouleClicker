<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=<div class="container">
        <div class="icon">🎵</div>
        <h1>Sélectionner une Musique</h1>
        
        <div class="file-input-wrapper">
            <input type="file" id="audioFile" accept="audio/*">
            <label for="audioFile" class="file-label">
                📁 Parcourir les fichiers
            </label>
        </div>

        <div class="file-info" id="fileInfo">
            <div class="file-name" id="fileName"></div>
            <audio controls class="audio-player" id="audioPlayer"></audio>
        </div>

        <button class="save-btn" id="saveBtn">
            💾 Enregistrer à côté du fichier
        </button>

        <div class="message" id="message"></div>
    </div>

    <script>
        const audioFile = document.getElementById('audioFile');
        const fileInfo = document.getElementById('fileInfo');
        const fileName = document.getElementById('fileName');
        const audioPlayer = document.getElementById('audioPlayer');
        const saveBtn = document.getElementById('saveBtn');
        const message = document.getElementById('message');

        let selectedFile = null;

        audioFile.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                selectedFile = file;
                fileName.textContent = `📄 ${file.name}`;
                
                const url = URL.createObjectURL(file);
                audioPlayer.src = url;
                
                fileInfo.classList.add('active');
                saveBtn.classList.add('active');
                message.style.display = 'none';
            }
        });

        saveBtn.addEventListener('click', () => {
            if (!selectedFile) return;

            saveBtn.disabled = true;
            saveBtn.textContent = '⏳ Enregistrement...';

            try {
                const link = document.createElement('a');
                link.href = URL.createObjectURL(selectedFile);
                link.download = selectedFile.name;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                message.className = 'message success';
                message.textContent = '✅ Fichier enregistré avec succès !';
                message.style.display = 'block';

                setTimeout(() => {
                    saveBtn.disabled = false;
                    saveBtn.textContent = '💾 Enregistrer à côté du fichier';
                }, 2000);

            } catch (error) {
                message.className = 'message error';
                message.textContent = '❌ Erreur lors de l\'enregistrement';
                message.style.display = 'block';
                
                saveBtn.disabled = false;
                saveBtn.textContent = '💾 Enregistrer à côté du fichier';
            }
        });
    </script>, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    
</body>
</html>