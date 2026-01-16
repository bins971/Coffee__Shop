const fetch = require('node-fetch');

async function testUpdate() {
    try {
        // 1. Get a product
        const res = await fetch('http://localhost:5000/api/inventory');
        const products = await res.json();
        if (products.length === 0) {
            console.log('No products to test');
            return;
        }
        const product = products[0];
        console.log(`Testing with product: ${product.name} (Currently Active: ${product.isActive})`);

        // 2. Toggle status
        const newStatus = !product.isActive;
        console.log(`Setting status to: ${newStatus}`);

        const updateRes = await fetch(`http://localhost:5000/api/inventory/${product._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                stock: product.stock,
                isActive: newStatus
            })
        });

        if (!updateRes.ok) {
            console.log('Update failed:', await updateRes.text());
            return;
        }

        const updatedProduct = await updateRes.json();
        console.log(`Server responded: Active=${updatedProduct.isActive}`);

        // 3. Verify fetch
        const res2 = await fetch('http://localhost:5000/api/inventory');
        const products2 = await res2.json();
        const p2 = products2.find(p => p._id === product._id);
        console.log(`Refetched product: Active=${p2.isActive}`);

        if (p2.isActive === newStatus) {
            console.log('SUCCESS: Status updated correctly.');
        } else {
            console.log('FAILURE: Status did not persist.');
        }

        // 4. Revert
        await fetch(`http://localhost:5000/api/inventory/${product._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                stock: product.stock,
                isActive: product.isActive
            })
        });

    } catch (e) {
        console.error(e);
    }
}

testUpdate();
