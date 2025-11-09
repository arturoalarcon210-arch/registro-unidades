class UnitManager {
    constructor() {
        this.units = this.loadUnits();
        this.currentFilter = 'all';
        this.editingUnitId = null;
        this.photosBefore = [];
        this.photosAfter = [];
        
        this.initializeElements();
        this.bindEvents();
        this.renderUnits();
        this.updateCounts();
        this.initializeAnimations();
    }

    initializeElements() {
        // Main elements
        this.searchInput = document.getElementById('searchInput');
        this.unitsContainer = document.getElementById('unitsContainer');
        this.emptyState = document.getElementById('emptyState');
        this.addUnitBtn = document.getElementById('addUnitBtn');
        this.unitModal = document.getElementById('unitModal');
        
        // Filter buttons
        this.filterAll = document.getElementById('filterAll');
        this.filterPreventivo = document.getElementById('filterPreventivo');
        this.filterCorrectivo = document.getElementById('filterCorrectivo');
        
        // Counter spans
        this.countAll = document.getElementById('countAll');
        this.countPreventivo = document.getElementById('countPreventivo');
        this.countCorrectivo = document.getElementById('countCorrectivo');
        
        // Modal elements
        this.modalTitle = document.getElementById('modalTitle');
        this.closeModal = document.getElementById('closeModal');
        this.unitForm = document.getElementById('unitForm');
        this.cancelBtn = document.getElementById('cancelBtn');
        
        // Form inputs
        this.unitNumber = document.getElementById('unitNumber');
        this.entryDate = document.getElementById('entryDate');
        this.truckExitDate = document.getElementById('truckExitDate');
        this.roundHouseExitDate = document.getElementById('roundHouseExitDate');
        this.maintenanceType = document.getElementById('maintenanceType');
        this.heightA = document.getElementById('heightA');
        this.heightB = document.getElementById('heightB');
        this.observations = document.getElementById('observations');
        
        // Photo elements
        this.photosBeforeContainer = document.getElementById('photosBeforeContainer');
        this.photosAfterContainer = document.getElementById('photosAfterContainer');
        this.photosBeforeInput = document.getElementById('photosBefore');
        this.photosAfterInput = document.getElementById('photosAfter');
        this.addPhotosBeforeBtn = document.getElementById('addPhotosBefore');
        this.addPhotosAfterBtn = document.getElementById('addPhotosAfter');
        
        // PDF elements
        this.pdfButtonContainer = document.getElementById('pdfButtonContainer');
        this.generatePdfBtn = document.getElementById('generatePdfBtn');
    }

    bindEvents() {
        // Search
        this.searchInput.addEventListener('input', () => this.handleSearch());
        
        // Filters
        this.filterAll.addEventListener('click', () => this.setFilter('all'));
        this.filterPreventivo.addEventListener('click', () => this.setFilter('preventivo'));
        this.filterCorrectivo.addEventListener('click', () => this.setFilter('correctivo'));
        
        // Modal
        this.addUnitBtn.addEventListener('click', () => this.openModal());
        this.closeModal.addEventListener('click', () => this.closeModal());
        this.cancelBtn.addEventListener('click', () => this.closeModal());
        this.unitModal.addEventListener('click', (e) => {
            if (e.target === this.unitModal) this.closeModal();
        });
        
        // Form
        this.unitForm.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Photo uploads
        this.addPhotosBeforeBtn.addEventListener('click', () => this.photosBeforeInput.click());
        this.addPhotosAfterBtn.addEventListener('click', () => this.photosAfterInput.click());
        this.photosBeforeInput.addEventListener('change', (e) => this.handlePhotoUpload(e, 'before'));
        this.photosAfterInput.addEventListener('change', (e) => this.handlePhotoUpload(e, 'after'));
        
        // PDF generation
        this.generatePdfBtn.addEventListener('click', () => this.generatePDF());
    }

    initializeAnimations() {
        // Initialize text splitting for animations
        Splitting();
        
        // Animate title
        anime({
            targets: '[data-splitting] .char',
            translateY: [-100, 0],
            opacity: [0, 1],
            easing: 'easeOutExpo',
            duration: 1400,
            delay: (el, i) => 30 * i
        });
    }

    loadUnits() {
        const stored = localStorage.getItem('units');
        return stored ? JSON.parse(stored) : [];
    }

    saveUnits() {
        localStorage.setItem('units', JSON.stringify(this.units));
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    handleSearch() {
        this.renderUnits();
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update filter button states
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        
        switch(filter) {
            case 'all':
                this.filterAll.classList.add('active');
                break;
            case 'preventivo':
                this.filterPreventivo.classList.add('active');
                break;
            case 'correctivo':
                this.filterCorrectivo.classList.add('active');
                break;
        }
        
        this.renderUnits();
    }

    getFilteredUnits() {
        let filtered = this.units;
        
        // Apply search filter
        const searchTerm = this.searchInput.value.toLowerCase().trim();
        if (searchTerm) {
            filtered = filtered.filter(unit => 
                unit.number.toString().includes(searchTerm)
            );
        }
        
        // Apply type filter
        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(unit => unit.maintenanceType === this.currentFilter);
        }
        
        // Sort by entry date (newest first)
        return filtered.sort((a, b) => new Date(b.entryDate) - new Date(a.entryDate));
    }

    updateCounts() {
        const all = this.units.length;
        const preventivo = this.units.filter(u => u.maintenanceType === 'preventivo').length;
        const correctivo = this.units.filter(u => u.maintenanceType === 'correctivo').length;
        
        this.countAll.textContent = all;
        this.countPreventivo.textContent = preventivo;
        this.countCorrectivo.textContent = correctivo;
    }

    renderUnits() {
        const filteredUnits = this.getFilteredUnits();
        
        if (filteredUnits.length === 0) {
            this.unitsContainer.innerHTML = '';
            this.emptyState.classList.remove('hidden');
            return;
        }
        
        this.emptyState.classList.add('hidden');
        
        this.unitsContainer.innerHTML = filteredUnits.map(unit => this.createUnitCard(unit)).join('');
        
        // Animate new cards
        anime({
            targets: '.unit-card',
            scale: [0.8, 1],
            opacity: [0, 1],
            easing: 'easeOutExpo',
            duration: 600,
            delay: (el, i) => 100 * i
        });
    }

    createUnitCard(unit) {
        const hasWarning = !unit.roundHouseExitDate;
        const maintenanceClass = unit.maintenanceType === 'preventivo' ? 'maintenance-preventivo' : 'maintenance-correctivo';
        const maintenanceText = unit.maintenanceType === 'preventivo' ? 'Preventivo' : 'Correctivo';
        
        return `
            <div class="unit-card card-shadow bg-white rounded-xl p-6 cursor-pointer" onclick="unitManager.editUnit('${unit.id}')">
                <div class="flex justify-between items-start mb-4">
                    <div class="unit-number text-3xl font-bold">${unit.number}</div>
                    ${hasWarning ? '<div class="warning-icon text-yellow-500 text-xl">⚠️</div>' : ''}
                </div>
                
                <div class="mb-4">
                    <span class="${maintenanceClass} px-3 py-1 rounded-full text-sm font-medium">
                        ${maintenanceText}
                    </span>
                </div>
                
                ${unit.observations ? `
                    <div class="text-gray-600 text-sm mb-3 line-clamp-2">
                        ${unit.observations}
                    </div>
                ` : ''}
                
                <div class="text-gray-400 text-sm">
                    Ingreso: ${new Date(unit.entryDate).toLocaleDateString('es-ES')}
                </div>
                
                ${unit.heightA || unit.heightB ? `
                    <div class="mt-3 text-xs text-gray-500">
                        Alturas: A${unit.heightA || '-'} / B${unit.heightB || '-'}
                    </div>
                ` : ''}
            </div>
        `;
    }

    openModal(unitId = null) {
        this.editingUnitId = unitId;
        
        if (unitId) {
            const unit = this.units.find(u => u.id === unitId);
            if (unit) {
                this.modalTitle.textContent = 'Editar Unidad';
                this.fillForm(unit);
                this.pdfButtonContainer.classList.remove('hidden'); // Show PDF button when editing
            }
        } else {
            this.modalTitle.textContent = 'Añadir Unidad';
            this.clearForm();
            this.pdfButtonContainer.classList.add('hidden'); // Hide PDF button when adding new
        }
        
        this.unitModal.classList.remove('hidden');
        
        // Animate modal
        anime({
            targets: this.unitModal.querySelector('.bg-white'),
            scale: [0.8, 1],
            opacity: [0, 1],
            easing: 'easeOutExpo',
            duration: 300
        });
    }

    closeModal() {
        this.unitModal.classList.add('hidden');
        this.clearForm();
        this.editingUnitId = null;
    }

    fillForm(unit) {
        this.unitNumber.value = unit.number;
        this.entryDate.value = unit.entryDate;
        this.truckExitDate.value = unit.truckExitDate || '';
        this.roundHouseExitDate.value = unit.roundHouseExitDate || '';
        this.maintenanceType.value = unit.maintenanceType;
        this.heightA.value = unit.heightA || '';
        this.heightB.value = unit.heightB || '';
        this.observations.value = unit.observations || '';
        
        // Load photos
        this.photosBefore = unit.photosBefore || [];
        this.photosAfter = unit.photosAfter || [];
        this.renderPhotos();
    }

    clearForm() {
        this.unitForm.reset();
        this.photosBefore = [];
        this.photosAfter = [];
        this.photosBeforeContainer.innerHTML = '';
        this.photosAfterContainer.innerHTML = '';
    }

    handleSubmit(e) {
        e.preventDefault();
        
        const formData = {
            number: parseInt(this.unitNumber.value),
            entryDate: this.entryDate.value,
            truckExitDate: this.truckExitDate.value || null,
            roundHouseExitDate: this.roundHouseExitDate.value || null,
            maintenanceType: this.maintenanceType.value,
            heightA: this.heightA.value ? parseFloat(this.heightA.value) : null,
            heightB: this.heightB.value ? parseFloat(this.heightB.value) : null,
            observations: this.observations.value.trim(),
            photosBefore: this.photosBefore,
            photosAfter: this.photosAfter
        };
        
        if (this.editingUnitId) {
            // Edit existing unit
            const index = this.units.findIndex(u => u.id === this.editingUnitId);
            if (index !== -1) {
                this.units[index] = { ...this.units[index], ...formData };
            }
        } else {
            // Add new unit
            const newUnit = {
                id: this.generateId(),
                ...formData,
                createdAt: new Date().toISOString()
            };
            this.units.push(newUnit);
        }
        
        this.saveUnits();
        this.renderUnits();
        this.updateCounts();
        this.closeModal();
        
        // Show success animation
        this.showNotification(this.editingUnitId ? 'Unidad actualizada' : 'Unidad añadida');
    }

    editUnit(unitId) {
        this.openModal(unitId);
    }

    handlePhotoUpload(e, type) {
        const files = Array.from(e.target.files);
        const currentPhotos = type === 'before' ? this.photosBefore : this.photosAfter;
        const maxPhotos = 6;
        
        if (currentPhotos.length + files.length > maxPhotos) {
            this.showNotification(`Máximo ${maxPhotos} fotos permitidas`, 'error');
            return;
        }
        
        files.forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    if (type === 'before') {
                        this.photosBefore.push(e.target.result);
                    } else {
                        this.photosAfter.push(e.target.result);
                    }
                    this.renderPhotos();
                };
                reader.readAsDataURL(file);
            }
        });
        
        // Reset file input
        e.target.value = '';
    }

    renderPhotos() {
        // Render before photos
        this.photosBeforeContainer.innerHTML = this.photosBefore.map((photo, index) => 
            this.createPhotoElement(photo, index, 'before')
        ).join('');
        
        // Render after photos
        this.photosAfterContainer.innerHTML = this.photosAfter.map((photo, index) => 
            this.createPhotoElement(photo, index, 'after')
        ).join('');
        
        // Bind photo removal events
        document.querySelectorAll('.remove-photo').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const index = parseInt(e.target.dataset.index);
                const type = e.target.dataset.type;
                this.removePhoto(index, type);
            });
        });
    }

    createPhotoElement(photo, index, type) {
        return `
            <div class="photo-container relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
                <img src="${photo}" alt="Foto" class="w-full h-full object-cover">
                <button class="remove-photo absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 transition-colors" 
                        data-index="${index}" data-type="${type}">
                    ×
                </button>
            </div>
        `;
    }

    removePhoto(index, type) {
        if (type === 'before') {
            this.photosBefore.splice(index, 1);
        } else {
            this.photosAfter.splice(index, 1);
        }
        this.renderPhotos();
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 px-6 py-3 rounded-lg text-white font-medium z-50 ${
            type === 'error' ? 'bg-red-500' : 'bg-green-500'
        }`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Animate in
        anime({
            targets: notification,
            translateX: [300, 0],
            opacity: [0, 1],
            easing: 'easeOutExpo',
            duration: 300
        });
        
        // Remove after 3 seconds
        setTimeout(() => {
            anime({
                targets: notification,
                translateX: [0, 300],
                opacity: [1, 0],
                easing: 'easeInExpo',
                duration: 300,
                complete: () => notification.remove()
            });
        }, 3000);
    }

    async generatePDF() {
        if (!this.editingUnitId) return;
        
        const unit = this.units.find(u => u.id === this.editingUnitId);
        if (!unit) return;
        
        try {
            this.showNotification('Generando PDF...', 'info');
            
            // Create new jsPDF instance
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('p', 'mm', 'a4');
            
            // Page dimensions
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            
            // Colors
            const primaryColor = [59, 130, 246]; // blue-500
            const successColor = [16, 185, 129]; // green-500
            const errorColor = [239, 68, 68]; // red-500
            const grayColor = [107, 114, 128]; // gray-500
            
            // Header
            doc.setFillColor(...primaryColor);
            doc.rect(0, 0, pageWidth, 25, 'F');
            
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(20);
            doc.setFont('helvetica', 'bold');
            doc.text('REGISTRO DE UNIDAD', pageWidth / 2, 15, { align: 'center' });
            
            doc.setFontSize(12);
            doc.setFont('helvetica', 'normal');
            doc.text(`Unidad #${unit.number}`, pageWidth / 2, 22, { align: 'center' });
            
            // Maintenance type badge
            const maintenanceColor = unit.maintenanceType === 'preventivo' ? successColor : errorColor;
            doc.setFillColor(...maintenanceColor);
            doc.rect(pageWidth - 50, 30, 40, 8, 'F');
            
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.text(unit.maintenanceType.toUpperCase(), pageWidth - 30, 35, { align: 'center' });
            
            // Content starts at y = 45
            let yPosition = 45;
            const lineHeight = 8;
            
            // Basic Information Section
            doc.setTextColor(...primaryColor);
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text('INFORMACIÓN BÁSICA', 15, yPosition);
            
            yPosition += 10;
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            
            const basicInfo = [
                `Número de Unidad: ${unit.number}`,
                `Fecha de Ingreso: ${new Date(unit.entryDate).toLocaleDateString('es-ES')}`,
                `Fecha de Salida (Truques): ${unit.truckExitDate ? new Date(unit.truckExitDate).toLocaleDateString('es-ES') : 'No registrada'}`,
                `Fecha de Salida (Casa Redonda): ${unit.roundHouseExitDate ? new Date(unit.roundHouseExitDate).toLocaleDateString('es-ES') : 'No registrada'}`,
                `Tipo de Mantenimiento: ${unit.maintenanceType === 'preventivo' ? 'Preventivo' : 'Correctivo'}`
            ];
            
            basicInfo.forEach(info => {
                doc.text(info, 15, yPosition);
                yPosition += lineHeight;
            });
            
            // Technical Information Section
            yPosition += 5;
            doc.setTextColor(...primaryColor);
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text('INFORMACIÓN TÉCNICA', 15, yPosition);
            
            yPosition += 10;
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            
            if (unit.heightA || unit.heightB) {
                doc.text(`Altura Lado A: ${unit.heightA || 'No registrada'} m`, 15, yPosition);
                yPosition += lineHeight;
                doc.text(`Altura Lado B: ${unit.heightB || 'No registrada'} m`, 15, yPosition);
                yPosition += lineHeight;
            }
            
            // Observations Section
            if (unit.observations) {
                yPosition += 5;
                doc.setTextColor(...primaryColor);
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.text('OBSERVACIONES', 15, yPosition);
                
                yPosition += 10;
                doc.setTextColor(0, 0, 0);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'normal');
                
                // Split observations into multiple lines if too long
                const observations = unit.observations;
                const maxWidth = pageWidth - 30;
                const lines = doc.splitTextToSize(observations, maxWidth);
                
                lines.forEach(line => {
                    doc.text(line, 15, yPosition);
                    yPosition += 6;
                });
            }
            
            // Photos Section
            const photosBefore = unit.photosBefore || [];
            const photosAfter = unit.photosAfter || [];
            
            if (photosBefore.length > 0 || photosAfter.length > 0) {
                yPosition += 10;
                
                // Check if we need a new page
                if (yPosition > pageHeight - 50) {
                    doc.addPage();
                    yPosition = 20;
                }
                
                doc.setTextColor(...primaryColor);
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.text('REGISTRO FOTOGRÁFICO', 15, yPosition);
                yPosition += 15;
                
                // Photos Before
                if (photosBefore.length > 0) {
                    doc.setTextColor(0, 0, 0);
                    doc.setFontSize(12);
                    doc.setFont('helvetica', 'bold');
                    doc.text('FOTOS ANTES:', 15, yPosition);
                    yPosition += 10;
                    
                    // Add photos before to PDF
                    for (let i = 0; i < photosBefore.length; i++) {
                        if (i % 2 === 0 && i > 0) {
                            yPosition += 45;
                        }
                        
                        if (yPosition > pageHeight - 50) {
                            doc.addPage();
                            yPosition = 20;
                        }
                        
                        try {
                            const imgData = photosBefore[i];
                            const x = 15 + (i % 2) * 90;
                            doc.addImage(imgData, 'JPEG', x, yPosition, 40, 30);
                            doc.setFontSize(8);
                            doc.text(`Foto ${i + 1}`, x + 15, yPosition + 35);
                        } catch (error) {
                            console.error('Error adding photo to PDF:', error);
                        }
                    }
                    
                    yPosition += 40;
                }
                
                // Photos After
                if (photosAfter.length > 0) {
                    if (yPosition > pageHeight - 50) {
                        doc.addPage();
                        yPosition = 20;
                    }
                    
                    doc.setTextColor(0, 0, 0);
                    doc.setFontSize(12);
                    doc.setFont('helvetica', 'bold');
                    doc.text('FOTOS DESPUÉS:', 15, yPosition);
                    yPosition += 10;
                    
                    // Add photos after to PDF
                    for (let i = 0; i < photosAfter.length; i++) {
                        if (i % 2 === 0 && i > 0) {
                            yPosition += 45;
                        }
                        
                        if (yPosition > pageHeight - 50) {
                            doc.addPage();
                            yPosition = 20;
                        }
                        
                        try {
                            const imgData = photosAfter[i];
                            const x = 15 + (i % 2) * 90;
                            doc.addImage(imgData, 'JPEG', x, yPosition, 40, 30);
                            doc.setFontSize(8);
                            doc.text(`Foto ${i + 1}`, x + 15, yPosition + 35);
                        } catch (error) {
                            console.error('Error adding photo to PDF:', error);
                        }
                    }
                }
            }
            
            // Footer
            const totalPages = doc.internal.getNumberOfPages();
            for (let i = 1; i <= totalPages; i++) {
                doc.setPage(i);
                doc.setTextColor(grayColor);
                doc.setFontSize(8);
                doc.text(`Generado el ${new Date().toLocaleDateString('es-ES')} - Página ${i} de ${totalPages}`, 
                        pageWidth / 2, pageHeight - 10, { align: 'center' });
            }
            
            // Save PDF
            const fileName = `Unidad_${unit.number}_${new Date().toISOString().split('T')[0]}.pdf`;
            doc.save(fileName);
            
            this.showNotification('PDF generado exitosamente');
            
        } catch (error) {
            console.error('Error generating PDF:', error);
            this.showNotification('Error al generar PDF', 'error');
        }
    }
}

// Initialize the application
let unitManager;

document.addEventListener('DOMContentLoaded', () => {
    unitManager = new UnitManager();
    
    // Add some sample data if no units exist
    if (unitManager.units.length === 0) {
        const sampleUnits = [
            {
                id: unitManager.generateId(),
                number: 4545,
                entryDate: '2025-01-15',
                truckExitDate: '2025-01-20',
                roundHouseExitDate: '2025-01-22',
                maintenanceType: 'preventivo',
                heightA: 3.5,
                heightB: 3.4,
                observations: 'Mantenimiento preventivo regular. Todo en orden.',
                photosBefore: [],
                photosAfter: [],
                createdAt: new Date().toISOString()
            },
            {
                id: unitManager.generateId(),
                number: 3232,
                entryDate: '2025-01-12',
                truckExitDate: '2025-01-18',
                roundHouseExitDate: null,
                maintenanceType: 'correctivo',
                heightA: 3.2,
                heightB: 3.1,
                observations: 'Reparación de sistema de frenos. Pendiente salida casa redonda.',
                photosBefore: [],
                photosAfter: [],
                createdAt: new Date().toISOString()
            },
            {
                id: unitManager.generateId(),
                number: 7878,
                entryDate: '2025-01-10',
                truckExitDate: '2025-01-16',
                roundHouseExitDate: '2025-01-19',
                maintenanceType: 'preventivo',
                heightA: 3.6,
                heightB: 3.5,
                observations: 'Cambio de aceite y filtros. Revisión general complet