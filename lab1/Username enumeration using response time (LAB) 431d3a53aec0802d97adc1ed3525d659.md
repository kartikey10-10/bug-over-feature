# Username enumeration using response time (LAB)

This lab demonstrates **username enumeration through a timing side channel**: login response times can reveal whether an account exists. The goal is to identify a valid username, determine its password, and access its account.

Your credentials: wiener:peter

---

Intercept a login request with Burp Suite and send it to Repeater. Compare response times for an invalid username and the known username, using incorrect passwords in both cases.

1. An invalid username and password produced a response time of approximately **205 ms**.

![Screenshot From 2026-12-10 10-02-23.png](Screenshot_From_2026-12-10_10-02-23.png)

1. The valid username `wiener` with an incorrect password took approximately **636 ms**. This suggests extra processing for valid users; repeat measurements to distinguish a timing difference from network noise.

![Screenshot From 2026-12-10 10-04-30.png](Screenshot_From_2026-12-10_10-04-30.png)

![Screenshot From 2026-12-10 10-04-44.png](Screenshot_From_2026-12-10_10-04-44.png)

1. Send the request to Intruder and select **Pitchfork**, which pairs payloads from multiple lists by position. Mark the `X-Forwarded-For` header and username as payload positions:

```jsx
X-Forwarded-For: §1§

username=§wiener§
```

`X-Forwarded-For` is a proxy header that can indicate the originating client IP. In this lab, the server trusts its client-supplied value for rate limiting, so changing it bypasses the IP-based block. Pair distinct header values with the candidate username list.

---

1. Compare response times in the results. The candidate `user` showed a longer response despite similar status codes, lengths, and errors, making it a likely valid username.

![Screenshot From 2026-12-10 10-05-16.png](Screenshot_From_2026-12-10_10-05-16.png)

![Screenshot From 2026-12-10 10-08-41.png](Screenshot_From_2026-12-10_10-08-41.png)

1. Run another Pitchfork attack with `user` fixed as the username. Pair distinct `X-Forwarded-For` values with the candidate password list.

![Screenshot From 2026-12-10 10-10-30.png](Screenshot_From_2026-12-10_10-10-30.png)

---

1. One response returned **HTTP 302** with a different length, indicating a likely successful login. Inspect the response and redirect to verify it.

![Screenshot From 2026-12-10 10-14-00.png](Screenshot_From_2026-12-10_10-14-00.png)

---

1. In Repeater, submit `user:1234567890`. The response redirects to the account page; follow the redirect to verify access and complete the lab.

![Screenshot From 2026-12-10 10-14-15.png](Screenshot_From_2026-12-10_10-14-15.png)

---

**Mistake:** An HTTP request's headers and body must be separated by a blank line.