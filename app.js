/**
 * InventorySafe Logic
 * Developer: Senior Privacy-First Web Developer
 * Features: Local-first, Ultra-secure, No innerHTML
 */

"use strict";

const DB_KEY = "inventory_data";
let inventory = JSON.parse(localStorage.getItem(DB_KEY)) || [];

// DOM Elements
const listContainer = document.getElementById("inventory-list");
const totalCountEl = document.getElementById("total-count");
const modal = document.getElementById("modal-item");
const form = document.getElementById("form-item");
const modalTitle = document.getElementById("modal-title");
const dashboardCharts = document.getElementById("dashboard-charts");
const alertsList = document.getElementById("alerts-list");
const inputSearch = document.getElementById("input-search");
const navTabs = document.querySelector(".tab-nav");
const tabPanels = document.querySelectorAll(".tab-panel");

// Inputs
const inputId = document.getElementById("item-id");
const inputName = document.getElementById("item-name");
const inputQty = document.getElementById("item-qty");
const inputCategory = document.getElementById("item-category");
const inputLocations = document.getElementById("item-locations");
const inputRepoMin = document.getElementById("item-repo-min");
const inputBroken = document.getElementById("item-broken");

/**
 * Sanitization Protocol
 */
const sanitize = (str) => {
    if (typeof str !== 'string') return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
};

/**
 * Business Logic: Calculate Status (Array Support for dual status)
 */
const calculateStatus = (item) => {
    const statuses = [];
    if (item.isBroken) statuses.push("Averiado");
    if (item.qty === 0) statuses.push("Agotado");
    else if (item.qty <= (item.minRepo || 5)) statuses.push("Reponer");
    
    if (statuses.length === 0) statuses.push("OK");
    return statuses;
};

/**
 * Re-indexing Protocol (Mandatory Core Rule)
 */
const reindexItems = () => {
    inventory = inventory.map((item, index) => {
        return {
            ...item,
            id: `item_${(index + 1).toString().padStart(4, '0')}`
        };
    });
    saveAndRender();
};

const saveAndRender = () => {
    localStorage.setItem(DB_KEY, JSON.stringify(inventory));
    render();
};

/**
 * Rendering Protocol (textContent / createElement only)
 */
const render = () => {
    // Shared empty logic
    const createEmptyMsg = (msg) => {
        const p = document.createElement("p");
        p.textContent = msg;
        p.style.textAlign = "center";
        p.style.padding = "2rem";
        p.style.color = "var(--text-secondary)";
        return p;
    };

    // Dashboard Render
    totalCountEl.textContent = inventory.reduce((sum, item) => sum + item.qty, 0);
    dashboardCharts.textContent = "";
    
    if (inventory.length === 0) {
        dashboardCharts.appendChild(createEmptyMsg("El inventario está vacío."));
    } else {
        const maxQty = Math.max(...inventory.map(i => i.qty), 10);
        inventory.forEach(item => {
            const card = document.createElement("div");
            card.className = "dashboard-card";

            const labels = document.createElement("div");
            labels.className = "bar-labels";
            const name = document.createElement("span");
            name.textContent = item.name;
            const qty = document.createElement("span");
            qty.textContent = `${item.qty} u.`;
            labels.appendChild(name);
            labels.appendChild(qty);

            const barContainer = document.createElement("div");
            barContainer.className = "bar-container";
            const barFill = document.createElement("div");
            barFill.className = "bar-fill";
            
            const perc = Math.min((item.qty / maxQty) * 100, 100);
            barFill.style.width = `${perc}%`;
            
            const statuses = calculateStatus(item);
            if (statuses.includes("Agotado")) {
                barFill.classList.add("status-alert");
            } else if (statuses.includes("Averiado")) {
                // Color amarillo-naranja
                barFill.style.background = "#ff9800";
            } else if (statuses.includes("Reponer")) {
                barFill.classList.add("status-warning");
            }
            
            barContainer.appendChild(barFill);
            card.appendChild(labels);
            card.appendChild(barContainer);
            dashboardCharts.appendChild(card);
        });
    }

    // Alertas Render
    alertsList.textContent = "";
    
    const getHighestPriority = (statuses) => {
        if (statuses.includes("Averiado")) return 1;
        if (statuses.includes("Agotado")) return 2;
        if (statuses.includes("Reponer")) return 3;
        return 4;
    };

    const alertItems = inventory
        .filter(i => !calculateStatus(i).includes("OK"))
        .sort((a, b) => getHighestPriority(calculateStatus(a)) - getHighestPriority(calculateStatus(b)));

    if (alertItems.length === 0) {
        alertsList.appendChild(createEmptyMsg("No hay alertas activas."));
    } else {
        alertItems.forEach(item => {
            alertsList.appendChild(createItemCard(item, true));
        });
    }

    // Inventario Render
    renderInventoryList(createEmptyMsg);
};

const renderInventoryList = (createEmptyMsg = null) => {
    if (!createEmptyMsg) {
        createEmptyMsg = (msg) => {
            const p = document.createElement("p");
            p.textContent = msg;
            p.style.textAlign = "center";
            p.style.padding = "2rem";
            p.style.color = "var(--text-secondary)";
            return p;
        };
    }

    listContainer.textContent = "";
    const query = (inputSearch.value || "").toLowerCase();
    
    const filtered = inventory.filter(i => {
        return i.name.toLowerCase().includes(query) || 
               i.id.toLowerCase().includes(query) ||
               (i.locations && i.locations.some(l => l.toLowerCase().includes(query)));
    });

    if (filtered.length === 0) {
        listContainer.appendChild(createEmptyMsg("No se encontraron resultados."));
        return;
    }

    filtered.forEach(item => {
        listContainer.appendChild(createItemCard(item, true));
    });
};

const createItemCard = (item, withActions = true) => {
    const card = document.createElement("div");
    card.className = "item-card";

    const info = document.createElement("div");
    info.className = "item-info";
    
    const titleContainer = document.createElement("h3");
    titleContainer.style.display = "flex";
    titleContainer.style.alignItems = "center";
    titleContainer.style.flexWrap = "wrap";
    titleContainer.style.gap = "0.4rem";
    
    const nameSpan = document.createElement("span");
    nameSpan.textContent = item.name;
    titleContainer.appendChild(nameSpan);

    const statuses = calculateStatus(item);
    if (!statuses.includes("OK")) {
        statuses.forEach((status) => {
            const badge = document.createElement("span");
            badge.className = `status-badge ${status.toLowerCase()}`;
            badge.textContent = status;

            // Prioridad Visual de Avería si está agotado
            if (status === "Averiado" && statuses.includes("Agotado")) {
                badge.style.border = "1px solid var(--error)";
                badge.style.boxShadow = "0 0 4px var(--error)";
            }

            titleContainer.appendChild(badge);
        });
    }

    const details = document.createElement("p");
    details.textContent = `${item.id} | Qty: ${item.qty} | ${item.category}`;

    info.appendChild(titleContainer);
    info.appendChild(details);

    if (item.locations && item.locations.length > 0) {
        const locs = document.createElement("p");
        locs.textContent = `📍 ${item.locations.join(", ")}`;
        locs.style.marginTop = "0.2rem";
        locs.style.color = "var(--accent)";
        info.appendChild(locs);
    }

    card.appendChild(info);

    if (withActions) {
        const actions = document.createElement("div");
        actions.className = "item-actions";
        
        // Quick Action: Toggle Avería
        const toggleBrokenBtn = document.createElement("button");
        toggleBrokenBtn.className = "btn-icon toggle-broken";
        toggleBrokenBtn.dataset.id = item.id;
        toggleBrokenBtn.title = item.isBroken ? "Marcar como Reparado" : "Marcar como Averiado";
        
        const toggleSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        toggleSvg.setAttribute("width", "18");
        toggleSvg.setAttribute("height", "18");
        toggleSvg.setAttribute("viewBox", "0 0 24 24");
        toggleSvg.setAttribute("fill", "none");
        toggleSvg.setAttribute("stroke", item.isBroken ? "#ff9800" : "currentColor");
        toggleSvg.setAttribute("stroke-width", "2");
        const togglePath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        if (item.isBroken) {
            // Un icono que refleja alerta/avería (triángulo alerta)
            togglePath.setAttribute("d", "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01");
        } else {
            // Icono llave inglesa para marcar avería
            togglePath.setAttribute("d", "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z");
        }
        toggleSvg.appendChild(togglePath);
        toggleBrokenBtn.appendChild(toggleSvg);

        const editBtn = document.createElement("button");
        editBtn.className = "btn-icon";
        editBtn.title = "Editar";
        const editSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        editSvg.setAttribute("width", "18");
        editSvg.setAttribute("height", "18");
        editSvg.setAttribute("viewBox", "0 0 24 24");
        editSvg.setAttribute("fill", "none");
        editSvg.setAttribute("stroke", "currentColor");
        editSvg.setAttribute("stroke-width", "2");
        const editPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        editPath.setAttribute("d", "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z");
        editSvg.appendChild(editPath);
        editBtn.appendChild(editSvg);
        editBtn.addEventListener("click", () => openModal(item));

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "btn-icon delete";
        deleteBtn.title = "Eliminar";
        const deleteSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        deleteSvg.setAttribute("width", "18");
        deleteSvg.setAttribute("height", "18");
        deleteSvg.setAttribute("viewBox", "0 0 24 24");
        deleteSvg.setAttribute("fill", "none");
        deleteSvg.setAttribute("stroke", "currentColor");
        deleteSvg.setAttribute("stroke-width", "2");
        const deletePoly = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
        deletePoly.setAttribute("points", "3 6 5 6 21 6");
        const deletePath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        deletePath.setAttribute("d", "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2");
        deleteSvg.appendChild(deletePoly);
        deleteSvg.appendChild(deletePath);
        deleteBtn.appendChild(deleteSvg);
        deleteBtn.addEventListener("click", () => deleteItem(item.id));

        actions.appendChild(toggleBrokenBtn);
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);
        card.appendChild(actions);
    }

    return card;
};

/**
 * CRUD Operations
 */
const openModal = (item = null) => {
    if (item) {
        modalTitle.textContent = "Editar Producto";
        inputId.value = item.id;
        inputName.value = item.name;
        inputQty.value = item.qty;
        inputCategory.value = item.category;
        inputLocations.value = item.locations ? item.locations.join(", ") : "";
        inputRepoMin.value = item.minRepo || 5;
        inputBroken.checked = item.isBroken || false;
    } else {
        modalTitle.textContent = "Añadir Producto";
        form.reset();
        inputId.value = "";
        inputLocations.value = "";
        inputRepoMin.value = 5;
        inputBroken.checked = false;
    }
    modal.classList.add("active");
};

const closeModal = () => {
    modal.classList.remove("active");
};

const saveItem = (e) => {
    e.preventDefault();
    
    // Sanitización y parseo de ubicaciones
    const locationString = inputLocations.value || "";
    const rawLocs = locationString.split(",")
        .map(s => sanitize(s.trim()))
        .filter(s => s !== "");

    const itemData = {
        id: inputId.value,
        name: sanitize(inputName.value.trim()),
        qty: parseInt(inputQty.value) || 0,
        category: sanitize(inputCategory.value.trim()),
        locations: rawLocs,
        minRepo: parseInt(inputRepoMin.value) || 0,
        isBroken: inputBroken.checked
    };

    if (itemData.id) {
        // Update
        const index = inventory.findIndex(i => i.id === itemData.id);
        if (index !== -1) inventory[index] = itemData;
    } else {
        // Create
        inventory.push(itemData);
    }

    closeModal();
    reindexItems();
};

const deleteItem = (id) => {
    if (confirm("¿Estás seguro de eliminar este producto?")) {
        inventory = inventory.filter(i => i.id !== id);
        reindexItems();
    }
};

/**
 * CSV Engine (Export with BOM)
 */
const exportCSV = () => {
    if (inventory.length === 0) return alert("No hay datos para exportar");

    const BOM = "\ufeff";
    const headers = ["ID", "Nombre", "Cantidad", "Categoría", "Ubicaciones", "MinRepo", "Averiado"];
    const rows = inventory.map(i => [
        i.id,
        `"${i.name.replace(/"/g, '""')}"`,
        i.qty,
        `"${i.category.replace(/"/g, '""')}"`,
        `"${(i.locations || []).join(", ").replace(/"/g, '""')}"`,
        i.minRepo || 5,
        i.isBroken ? "Sí" : "No"
    ]);

    const csvContent = BOM + [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `inventory_safe_${new Date().toISOString().slice(0,10)}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

/**
 * CSV Engine (Import with Validation & Reindex)
 */
const importCSV = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            // Eliminar BOM explícitamente si viniera persistente a pesar del readAsText
            const content = event.target.result.replace(/^\uFEFF/, '');
            const lines = content.split(/\r?\n/).filter(line => line.trim() !== "");
            
            const cleanField = (str) => {
                if (typeof str !== 'string') return "";
                str = str.trim();
                // Limpiar comillas externas y aplicar trim post-importación (espacios accidentales)
                if (str.startsWith('"') && str.endsWith('"') && str.length >= 2) {
                    str = str.slice(1, -1);
                }
                return str.trim();
            };

            // Basic validation (skip header)
            const newItems = lines.slice(1).map(line => {
                // regex: Separar por comas sólo si están fuera de comillas (Mantiene espacios internos)
                const cells = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
                if (!cells || cells.length < 4) return null;

                const rawLocsStr = cleanField(cells[4]);
                const locs = rawLocsStr ? rawLocsStr.split(",").map(s => sanitize(s.trim())).filter(s => s !== "") : [];

                return {
                    id: "", // Will be reindexed
                    name: sanitize(cleanField(cells[1])),
                    qty: parseInt(cleanField(cells[2])) || 0,
                    category: sanitize(cleanField(cells[3])),
                    locations: locs,
                    minRepo: cells[5] ? parseInt(cleanField(cells[5])) : 5,
                    isBroken: cells[6] ? cleanField(cells[6]).toLowerCase() === "sí" : false
                };
            }).filter(item => item !== null);

            if (newItems.length > 0) {
                if (confirm(`¿Importar ${newItems.length} productos? Se re-indexarán todos los IDs.`)) {
                    inventory = [...inventory, ...newItems];
                    reindexItems();
                }
            } else {
                alert("No se encontraron productos válidos en el archivo.");
            }
        } catch (err) {
            console.error(err);
            alert("Error al procesar el archivo CSV.");
        }
        e.target.value = ""; // Reset input
    };
    reader.readAsText(file, "UTF-8");
};

/**
 * Sharing Protocol (URL only)
 */
const shareApp = async () => {
    if (navigator.share) {
        try {
            await navigator.share({
                title: 'InventorySafe',
                text: 'Gestiona tu inventario de forma segura y local.',
                url: window.location.href
            });
        } catch (err) {
            console.log('Error compartiendo', err);
        }
    } else {
        alert("Tu navegador no soporta la función de compartir nativa.");
    }
};

const clearInventory = () => {
    if (confirm("⚠️ ¿Estás seguro de borrar TODO el inventario? Esta acción no se puede deshacer.")) {
        inventory = [];
        saveAndRender();
    }
};

// Event Listeners
document.getElementById("btn-add").addEventListener("click", () => openModal());
document.getElementById("btn-close-modal").addEventListener("click", closeModal);
document.getElementById("btn-export").addEventListener("click", exportCSV);
document.getElementById("btn-share").addEventListener("click", shareApp);
document.getElementById("btn-clear").addEventListener("click", clearInventory);
document.getElementById("input-import").addEventListener("change", importCSV);
form.addEventListener("submit", saveItem);

navTabs.addEventListener("click", (e) => {
    if (e.target.tagName === 'BUTTON' && e.target.dataset.tab) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        
        const tabId = `tab-${e.target.dataset.tab}`;
        tabPanels.forEach(panel => {
            if (panel.id === tabId) {
                panel.classList.remove('hidden');
            } else {
                panel.classList.add('hidden');
            }
        });
    }
});

inputSearch.addEventListener("input", () => renderInventoryList());

// Event Delegation to parent #app for toggling Broken Status (Security Pattern)
document.getElementById("app").addEventListener("click", (e) => {
    const btn = e.target.closest('.toggle-broken');
    if (btn) {
        const itemIndex = inventory.findIndex(i => i.id === btn.dataset.id);
        if (itemIndex > -1) {
            inventory[itemIndex].isBroken = !inventory[itemIndex].isBroken;
            saveAndRender();
        }
    }
});

// Initial Render
render();
