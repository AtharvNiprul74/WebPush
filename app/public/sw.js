self.addEventListener("push", (e) => {
    const data = e.data?.json() ?? {}
    const title = data.title || "New Notification";

    const options = {
        body: data.body || "You have a new update!",
        icon: "/vite.svg",
        badge: "/vite.svg",
    };

    e.waitUntil(
        self.registration.showNotification(title, options)
    );
});
