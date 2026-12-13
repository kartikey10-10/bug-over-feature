# Lab: Broken brute-force protection, IP block

This lab demonstrates a **logic flaw in IP-based brute-force protection**: a successful login resets the failed-attempt counter for the IP, allowing further password guesses against another account.

- Your credentials: `wiener:peter`
- Victim's username: `carlos`

---

**Goal:** Use the supplied password list to identify `carlos`'s password and access his account. Reset the IP's failure counter by logging in with `wiener:peter` between groups of guesses.

---

1. Intercept the login request and send it to Burp Repeater. Verify that a successful `wiener:peter` login resets the failed-attempt counter after two incorrect `carlos` attempts.

![Screenshot From 2026-12-12 12-43-04.png](Screenshot_From_2026-12-12_12-43-04.png)

---

![Screenshot From 2026-12-12 12-43-55.png](Screenshot_From_2026-12-12_12-43-55.png)

---

![Screenshot From 2026-12-12 18-32-45.png](Screenshot_From_2026-12-12_18-32-45.png)

---

1. Prepare paired username and password lists: alternate one `wiener:peter` login with two `carlos` password guesses. In Burp Intruder, select **Pitchfork**, which pairs payloads by position. Set the resource pool to one concurrent request so the sequence is preserved.

![Screenshot 2026-12-12 184729.png](Screenshot_2026-12-12_184729.png)

---

![Screenshot From 2026-12-12 18-33-32.png](Screenshot_From_2026-12-12_18-33-32.png)

---

1. Review the results. Most HTTP 302 responses correspond to `wiener:peter`; the 302 for `carlos:batman` indicates a likely successful login. Log in as `carlos` and follow the redirect to verify access.

![Screenshot From 2026-12-12 18-43-32.png](Screenshot_From_2026-12-12_18-43-32.png)