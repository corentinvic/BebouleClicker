document.addEventListener("DOMContentLoaded", () => {
    const shopModal = document.getElementById("shopModal");
    const shopBtn = document.getElementById("shopBtn");
    const closeBtn = document.querySelector(".close");

    shopBtn.addEventListener("click", () => {
        shopModal.style.display = "block";
        document.body.style.overflow = "hidden"; // empêche le scroll arrière-plan
    });

    closeBtn.addEventListener("click", () => {
        shopModal.style.display = "none";
        document.body.style.overflow = ""; // restaure le scroll
    });

    window.addEventListener("click", (e) => {
        if (e.target === shopModal) {
            shopModal.style.display = "none";
            document.body.style.overflow = "";
        }
    });
});