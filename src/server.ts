import { createApp } from './app';

const PORT = process.env.PORT || 5000;

const app = createApp();

app.listen(PORT, () => {
    console.log(`🚀 Ledger API server is running on http://localhost:${PORT}`);
    console.log(`📊 Endpoints:`);
    console.log(`   POST   /accounts`);
    console.log(`   GET    /accounts/:id`);
    console.log(`   POST   /transactions`);
    console.log(`   GET    /transactions/:id`);
    console.log(`   GET    /health`);
});

