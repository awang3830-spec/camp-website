const STORAGE_KEY = 'campRegistrations';

const form = document.getElementById('campForm');
const tableBody = document.getElementById('registrationTableBody');
const summary = document.getElementById('summary');
const clearDataButton = document.getElementById('clearData');
const uploadPreview = document.getElementById('uploadPreview');

const itineraryInput = document.getElementById('itinerary');
const photosInput = document.getElementById('photos');
const videosInput = document.getElementById('videos');

function getRegistrations() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveRegistrations(registrations) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(registrations));
}

function maskIdCard(idCard) {
  if (idCard.length < 8) return idCard;
  return `${idCard.slice(0, 4)}********${idCard.slice(-4)}`;
}

function renderTable() {
  const registrations = getRegistrations();
  tableBody.innerHTML = '';

  registrations.forEach((entry) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${entry.name}</td>
      <td>${entry.gender}</td>
      <td>${entry.age}</td>
      <td>${entry.contact}</td>
      <td>${maskIdCard(entry.idCard)}</td>
      <td>${entry.itineraryFiles.join('<br>') || '无'}</td>
      <td>${entry.photoFiles.join('<br>') || '无'}</td>
      <td>${entry.videoFiles.join('<br>') || '无'}</td>
    `;
    tableBody.appendChild(row);
  });

  summary.textContent = `当前总报名人数：${registrations.length} 人`;
}

function selectedFileNames(fileInput) {
  return [...fileInput.files].map((file) => file.name);
}

function refreshUploadPreview() {
  const itineraryFiles = selectedFileNames(itineraryInput);
  const photoFiles = selectedFileNames(photosInput);
  const videoFiles = selectedFileNames(videosInput);

  const renderGroup = (title, files) => {
    if (!files.length) return `<p><strong>${title}：</strong>未选择</p>`;
    const tags = files.map((fileName) => `<span class="file-tag">${fileName}</span>`).join('');
    return `<p><strong>${title}：</strong>${tags}</p>`;
  };

  uploadPreview.innerHTML = `
    ${renderGroup('行程计划', itineraryFiles)}
    ${renderGroup('照片', photoFiles)}
    ${renderGroup('视频', videoFiles)}
  `;
}

[itineraryInput, photosInput, videosInput].forEach((input) => {
  input.addEventListener('change', refreshUploadPreview);
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const entry = {
    name: formData.get('name').trim(),
    gender: formData.get('gender'),
    age: Number(formData.get('age')),
    contact: formData.get('contact').trim(),
    idCard: formData.get('idCard').trim(),
    itineraryFiles: selectedFileNames(itineraryInput),
    photoFiles: selectedFileNames(photosInput),
    videoFiles: selectedFileNames(videosInput)
  };

  const registrations = getRegistrations();
  registrations.push(entry);
  saveRegistrations(registrations);

  form.reset();
  refreshUploadPreview();
  renderTable();
});

clearDataButton.addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  renderTable();
  alert('所有报名数据已清空。');
});

refreshUploadPreview();
renderTable();
