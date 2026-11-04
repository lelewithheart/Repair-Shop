// The people of the neighbourhood. Savvy customers check invoices. Texts are in strings.en.js.
export const PERSONAS = [
    { id: 'novak', savvy: false, look: { hair: 'bun', hairColor: '#c9c6cf', shirt: '#8a5a9e', pants: '#4a4258', skin: '#e8b98f' } },
    { id: 'kev', savvy: true, look: { hair: 'cap', hairColor: '#c23b3b', shirt: '#2c2c34', pants: '#3a4a6b', skin: '#f0c8a0' } },
    { id: 'brandt', savvy: false, look: { hair: 'bald', hairColor: '#6b5a48', shirt: '#d8d4cc', pants: '#2e3442', skin: '#d9a679', tie: '#2f5d8a' } },
    { id: 'mia', savvy: false, look: { hair: 'long', hairColor: '#3b2a24', shirt: '#e0a23c', pants: '#2f4f55', skin: '#b8835a' } },
    { id: 'sandra', savvy: true, look: { hair: 'short', hairColor: '#7a3b22', shirt: '#3f7d6b', pants: '#33313f', skin: '#eec39a' } },
    { id: 'otto', savvy: false, look: { hair: 'bald', hairColor: '#e4e2dc', shirt: '#6e7a4a', pants: '#54483a', skin: '#e3b08a' } },
    { id: 'yusuf', savvy: false, look: { hair: 'short', hairColor: '#1f1b22', shirt: '#b5483f', pants: '#3b3a46', skin: '#a9744f' } },
    { id: 'lena', savvy: false, look: { hair: 'long', hairColor: '#d6a84f', shirt: '#7fb3c8', pants: '#7fb3c8', skin: '#f0c8a0' } },
    { id: 'huber', savvy: true, look: { hair: 'bun', hairColor: '#5a3a2a', shirt: '#2f5d8a', pants: '#2e3442', skin: '#e3b08a' } },
    { id: 'tom', savvy: true, look: { hair: 'cap', hairColor: '#3f7d6b', shirt: '#6b4fa0', pants: '#2c2c34', skin: '#d9a679' } },
    { id: 'priya', savvy: true, look: { hair: 'long', hairColor: '#1f1b22', shirt: '#c0483f', pants: '#33313f', skin: '#a9744f' } },
    { id: 'gustl', savvy: false, look: { hair: 'bald', hairColor: '#7a6a5a', shirt: '#54783f', pants: '#54483a', skin: '#e8a98f' } },
];

export const personaById = (id) => PERSONAS.find((p) => p.id === id);
