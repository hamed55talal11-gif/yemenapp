// ===== إعداد Pi SDK =====
let pi = null;
const PI_API_KEY = "YOUR_PI_API_KEY"; // غيّرها بمفتاحك من Developer Portal

// ===== تخزين المحتوى المدفوع =====
function isContentUnlocked(contentId) {
    const unlocked = JSON.parse(localStorage.getItem('unlockedContent') || '[]');
    return unlocked.includes(contentId);
}

function unlockContent(contentId) {
    const unlocked = JSON.parse(localStorage.getItem('unlockedContent') || '[]');
    if (!unlocked.includes(contentId)) {
        unlocked.push(contentId);
        localStorage.setItem('unlockedContent', JSON.stringify(unlocked));
    }
}

// ===== تهيئة Pi =====
async function initPi() {
    try {
        pi = await new Pi({
            apiKey: PI_API_KEY,
            version: "3.0",
            sandbox: true
        });
        console.log("✅ Pi SDK initialized");
    } catch (error) {
        console.error("❌ Pi initialization failed:", error);
    }
}

// ===== دالة الدفع =====
async function payForContent(contentId, contentName, amount) {
    if (!pi) {
        alert("جاري تهيئة Pi SDK...");
        await initPi();
    }

    try {
        const payment = await pi.createPayment({
            amount: amount,
            memo: `فتح محتوى: ${contentName}`,
            metadata: { contentId: contentId }
        });

        const approved = await payment.approve();
        if (approved) {
            unlockContent(contentId);
            alert(`✅ تم فتح "${contentName}" بنجاح!`);
            showSection('premium');
        } else {
            alert("❌ تم إلغاء الدفع");
        }
    } catch (error) {
        console.error("Payment error:", error);
        alert("حدث خطأ، حاول مرة أخرى");
    }
}

// ===== عرض المحتوى =====
function showSection(section) {
    const content = document.getElementById('content');
    let html = '';

    switch(section) {
        case 'home':
            html = `
                <section>
                    <h2>🌍 مرحباً بك في تراث اليمن</h2>
                    <p>استكشف جمال اليمن مجاناً، وادفع بـ Pi لفتح محتوى حصري!</p>
                    <div class="image-grid">
                        <img src="https://source.unsplash.com/400x300/?yemen" alt="اليمن">
                        <img src="https://source.unsplash.com/400x300/?sanaa" alt="صنعاء">
                        <img src="https://source.unsplash.com/400x300/?socotra" alt="سقطرى">
                    </div>
                    <p style="margin-top:20px; background:#f0ebe3; padding:15px; border-radius:15px;">
                        💡 <strong>محتوى مميز:</strong> محافظ تاريخية، فيديوهات نادرة، وأغاني حصرية - فقط بـ 5 Pi!
                    </p>
                </section>
            `;
            break;

        case 'tourism':
            html = `
                <section>
                    <h2>🏝️ سياحة في اليمن (مجاني)</h2>
                    <div class="image-grid">
                        <img src="https://source.unsplash.com/400x300/?old-sanaa" alt="صنعاء القديمة">
                        <img src="https://source.unsplash.com/400x300/?socotra-island" alt="سقطرى">
                        <img src="https://source.unsplash.com/400x300/?shibam" alt="شبام">
                    </div>
                    <p>استمتع بجمال اليمن الطبيعي والتاريخي.</p>
                </section>
            `;
            break;

        case 'heritage':
            html = `
                <section>
                    <h2>🏛️ تراث يمني (مجاني)</h2>
                    <div class="image-grid">
                        <img src="https://source.unsplash.com/400x300/?yemeni-food" alt="أكل يمني">
                        <img src="https://source.unsplash.com/400x300/?yemeni-clothes" alt="ملابس يمنية">
                    </div>
                    <p>اكتشف التراث الغني لليمن.</p>
                </section>
            `;
            break;

        case 'premium':
            const contentList = [
                { id: 'sanaa_old', name: 'صنعاء القديمة - جولة 360°', price: 5 },
                { id: 'socotra_secret', name: 'أسرار سقطرى الساحرة', price: 5 },
                { id: 'yemen_songs', name: 'أغاني يمنية نادرة', price: 3 }
            ];

            html = `<section><h2>⭐ محتوى مميز (مدفوع بـ Pi)</h2><div style="display:flex; flex-direction:column; gap:20px;">`;

            contentList.forEach(item => {
                const unlocked = isContentUnlocked(item.id);
                html += `
                    <div class="${unlocked ? 'premium-unlock' : 'premium-lock'}">
                        <h3>${unlocked ? '✅' : '🔒'} ${item.name}</h3>
                        ${unlocked ? `
                            <p>🎉 هذا المحتوى مفتوح! استمتع بالمشاهدة.</p>
                            <div class="image-grid">
                                <img src="https://source.unsplash.com/400x300/?yemen-${item.id}" alt="${item.name}">
                            </div>
                        ` : `
                            <p>💰 السعر: <strong>${item.price} Pi</strong></p>
                            <button class="pay-btn" onclick="payForContent('${item.id}', '${item.name}', ${item.price})">
                                🔓 ادفع وافتح
                            </button>
                        `}
                    </div>
                `;
            });

            html += `</div></section>`;
            break;

        case 'music':
            html = `
                <section>
                    <h2>🎵 أغاني يمنية (مجاني)</h2>
                    <div style="display:flex; flex-direction:column; gap:20px; align-items:center;">
                        <iframe width="300" height="200" src="https://www.youtube.com/embed/6n3pFFPSlW4" frameborder="0" allowfullscreen></iframe>
                        <iframe width="300" height="200" src="https://www.youtube.com/embed/6n3pFFPSlW4" frameborder="0" allowfullscreen></iframe>
                    </div>
                </section>
            `;
            break;
    }

    content.innerHTML = html;
}

// ===== تشغيل التطبيق =====
document.addEventListener('DOMContentLoaded', () => {
    initPi();
    showSection('home');
});