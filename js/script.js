let lootItems = [];
let totalValue = 0;

let removeList = document.getElementById('removeList');
let nameInput = document.getElementById('lootName');
let valueInput = document.getElementById('lootValue');
let rarityInput = document.getElementById('rarityInput');
let inputMessage = document.getElementById('lootMessage');
let sizeInput = document.getElementById('sizeInput');
let taxThresholdInput = document.getElementById('taxThreshold');
let taxRateInput = document.getElementById('taxRate');
let lootList = document.getElementById('lootList');
let totalValueSpans = document.querySelectorAll('.totalValue');
let guildTaxSpan = document.getElementById('guildTaxValue');
let afterTaxSpan = document.getElementById('afterTaxValue');
let perPersonSpan = document.getElementById('perPersonValue');

function getGuildTax() {
    let taxThreshold = parseFloat(taxThresholdInput.value);
    let taxRate = parseFloat(taxRateInput.value);

    if (isNaN(taxThreshold) || taxThreshold < 0) {
        taxThreshold = 0;
    }

    if (isNaN(taxRate) || taxRate < 0) {
        taxRate = 0;
    } else if (taxRate > 100) {
        taxRate = 100;
    }

    if (totalValue > taxThreshold) {
        return totalValue * (taxRate / 100);
    }

    return 0;
}

function getAfterTaxValue() {
    return totalValue - getGuildTax();
}

function updateMoneyDisplays() {
    let guildTax = getGuildTax();
    let afterTaxValue = totalValue - guildTax;

    totalValueSpans.forEach(span => {
        span.textContent = `$${totalValue.toFixed(2)}`;
    });

    guildTaxSpan.textContent = `$${guildTax.toFixed(2)}`;
    afterTaxSpan.textContent = `$${afterTaxValue.toFixed(2)}`;
}

function updateSplitValue() {
    let partySize = parseInt(sizeInput.value);

    if (isNaN(partySize) || partySize <= 0) {
        perPersonSpan.innerText = '$0.00';
        return;
    }

    let share = getAfterTaxValue() / partySize;
    perPersonSpan.innerText = `$${share.toFixed(2)}`;
}

function addLoot() {

    let name = nameInput.value.trim();
    let baseValue = parseFloat(valueInput.value);
    let rarityMultiplier = parseFloat(rarityInput.value);
    let rarityName = rarityInput.options[rarityInput.selectedIndex].dataset.rarity;
    let finalValue = baseValue * rarityMultiplier;

    if (name === '' || isNaN(baseValue) || baseValue <= 0) {
        inputMessage.innerText = 'Please enter a valid loot name and value.';
        return;
    }

    let lootItem = {
        name: name,
        baseValue: baseValue,
        rarity: rarityName,
        rarityMultiplier: rarityMultiplier,
        value: finalValue
    };

    lootItems.push(lootItem);
    totalValue += finalValue;

    nameInput.value = '';
    valueInput.value = '';
    rarityInput.value = '1';
    inputMessage.innerText = `${name} added as ${rarityName}.`;

    console.log(lootItems);

}

function splitLoot() {
    let partySize = parseInt(sizeInput.value);

    if (isNaN(partySize) || partySize <= 0) {
        inputMessage.innerText = 'Please enter a valid party size.';
        return;
    }

    updateSplitValue();
}

function removeLoot() {
    let toRemoveIndex = parseInt(removeList.value);

    if (isNaN(toRemoveIndex) || toRemoveIndex < 0 || toRemoveIndex >= lootItems.length) {
        inputMessage.innerText = 'Please select loot to remove.';
        return;
    }

    let removedLoot = lootItems.splice(toRemoveIndex, 1)[0];
    totalValue = Math.max(0, totalValue - removedLoot.value);
    inputMessage.innerText = `${removedLoot.name} removed.`;
}

function renderLoot() {

    lootList.innerHTML = '';
    removeList.innerHTML = '<option value="">Select loot to remove.</option>';


    if (lootItems.length === 0) {
        lootList.innerHTML = '<li>No loot added yet.</li>';
    } else {
        for (let i = 0; i < lootItems.length; i++) {
            let optn = document.createElement('option');
            optn.value = i;
            optn.innerText = `${lootItems[i].name}: $${lootItems[i].value.toFixed(2)}`;
            removeList.appendChild(optn);

            let li = document.createElement('li');
            li.textContent = `${i+1}. ${lootItems[i].name} (${lootItems[i].rarity} x${lootItems[i].rarityMultiplier}): $${lootItems[i].value.toFixed(2)}`;
            lootList.appendChild(li);
        }
    }

    updateMoneyDisplays();
    updateSplitValue();
    
}

document.querySelectorAll('button').forEach(btn =>{
    btn.addEventListener('click', () =>{
        let idBtn = btn.id;
        switch (idBtn) {
            case 'lootBtn':
                addLoot();
                break;
            case 'splitBtn':
                splitLoot();
                break;
            case 'removeBtn':
                removeLoot();
                break;
            default:
                break;
        }
        renderLoot();
    });
    
});

document.querySelectorAll('.party').forEach(input =>{
    input.addEventListener('input', () =>{
        updateMoneyDisplays();
        updateSplitValue();
    });
    
});

renderLoot();
