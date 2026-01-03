# DealHub.API launchSettings guide

## What launchSettings.json does
- **profiles**: Named run configurations (select with `--launch-profile`).
- **commandName: "Project"**: Runs Kestrel via `dotnet run`.
- **dotnetRunMessages**: Prints "Now listening on..." lines.
- **launchBrowser**: Auto-opens a browser on start (off here).
- **applicationUrl**: One or more addresses Kestrel binds to (separate with `;`).
- **environmentVariables**: Environment for the process (e.g., `Development`).

## Current configuration (checked into repo)
```json
{
  "$schema": "https://json.schemastore.org/launchsettings.json",
  "profiles": {
    "http": {
      "commandName": "Project",
      "dotnetRunMessages": true,
      "launchBrowser": false,
      "applicationUrl": "http://localhost:5224",
      "environmentVariables": {
        "ASPNETCORE_ENVIRONMENT": "Development"
      }
    },
    "https": {
      "commandName": "Project",
      "dotnetRunMessages": true,
      "launchBrowser": false,
      "applicationUrl": "https://localhost:7068;https://localhost:5001",
      "environmentVariables": {
        "ASPNETCORE_ENVIRONMENT": "Development"
      }
    }
  }
}
```
- Running with the `https` profile binds HTTPS on ports **7068** and **5001**.
- The `http` profile binds HTTP on port **5224**.
- We removed `UseUrls(...)` from `Program.cs` so these launch settings control the bindings.

## Do HTTP and HTTPS need different port numbers?
- Yes. HTTP and HTTPS cannot share the same port concurrently.
- Using distinct ports (e.g., HTTP 5224, HTTPS 7068/5001) is correct.

## Recommended setups
- **Option A: HTTP + HTTPS in one profile**
  - Example: `"applicationUrl": "https://localhost:7068;http://localhost:5224"`
  - With `app.UseHttpsRedirection()`, HTTP requests are redirected to HTTPS.
  - To force a specific HTTPS port, set:
    ```csharp
    app.Services.GetRequiredService<Microsoft.AspNetCore.Http.IHttpContextAccessor>();
    app.UseHttpsRedirection();
    // or in Program.cs before building:
    builder.Services.AddHttpsRedirection(options => options.HttpsPort = 7068);
    ```
- **Option B: Two HTTPS ports (no HTTP)**
  - Current setup: `"https://localhost:7068;https://localhost:5001"`.
  - Clean when you want HTTPS-only endpoints.
- **Option C: Separate profiles**
  - `http` profile for HTTP-only; `https` profile for HTTPS-only.
  - Run the one you need.

## Running with a profile
```powershell
# HTTPS profile (7068, 5001)
dotnet run --project .\src\DealHub.API\DealHub.API.csproj --launch-profile https

# HTTP profile (5224)
dotnet run --project .\src\DealHub.API\DealHub.API.csproj --launch-profile http
```

## OAuth/redirect URIs
- Redirect URIs must match scheme, host, port, and path exactly.
- If you use HTTPS 7068:
  - Example: `https://localhost:7068/api/Auth/google/callback`
- Note: In `Program.cs` the Google middleware sets `options.CallbackPath = "/signin-google"`.
  - If you keep that default, configure `https://localhost:7068/signin-google` (or `https://localhost:5001/signin-google`) in your OAuth provider.
  - Avoid relying on HTTP→HTTPS redirects for OAuth callbacks; providers usually don’t follow redirects.

## Binding to all interfaces (LAN)
- For access from other devices on your network, bind to `0.0.0.0` (not just `localhost`).
- Example: `"applicationUrl": "https://0.0.0.0:7068;https://0.0.0.0:5001"`.
- Dev certificates are for `localhost`; remote devices will see a certificate warning unless you install a trusted cert for that host.

## Dev certificate
- If you see HTTPS warnings locally, trust the dev cert:
```powershell
dotnet dev-certs https --trust
```

## Tips
- Always check the terminal output for the final bound addresses:
  - `Now listening on: https://localhost:7068`
  - `Now listening on: https://localhost:5001`
- If a build fails with file lock errors, stop the running process first (Ctrl+C or Stop in IDE).
