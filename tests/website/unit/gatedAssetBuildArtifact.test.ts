import { describe, it, expect } from "vitest";
import crypto from "crypto";
import fs from "fs";
import path from "path";

/**
 * Gated Asset Exclusion & Build-Artifact Protection Test (Next.js Edition)
 *
 * Verifies fail-closed asset governance across:
 * 1. public/ tree via exact approved relative-path allowlist & SHA-256 digests
 * 2. .next/ build output (manifests, HTML, static JS/CSS bundles, RSC payloads)
 */

describe("Gated Asset Exclusion & Next.js Build-Artifact Protection", () => {
  // Exact fail-closed allowlist of approved public/ relative paths -> SHA-256 digests
  const APPROVED_PUBLIC_ASSETS: Record<string, string> = {
    "assets/3 - ACM-W Code in Tandem - Event Report.pdf":
      "8449810ff5e3987bd64206e256f6bb432f661caa37769401326bdfaf7e2ce14e",
    "assets/SSN ACM-W Newsletter February 2026.pdf":
      "7ed057aebc18a189c70caba4b0e2ec419f99ab90e0ba0ecf5073d8daf7c22c17",
    "assets/SSN ACM-W Newsletter January 2026.pdf":
      "7ad69d054d76b886ff9acd3e43c3d3067f69e0c7c5e3099484eb80303d01fe32",
    "assets/SSN ACM-W Newsletter March 2026 (1).pdf":
      "13c9a6a8ecaaeb83d4d8f7e940899a2dbd007e1b117f1135337c5442e6e9d6b3",
    "assets/SSN ACM-W Newsletter September 2025.pdf":
      "b05a933f0a6df84fadce47f89fc541d39c6a958dc0f920dbfdc3a82046b55bd4",
    "assets/SSN ACM-W_December_2025.pdf":
      "56196dcdc7a24af5e0c5bd876c519dc7b40794821a48d5314885928c91114668",
    "assets/Womens-Day-Event-Report.pdf":
      "b4e985e0291fcaa17ac28fd94d933a523ce4575558e2c6a9d776b624ebd0efdf",
    // Editorial: every page of each Gazette PDF, for the flip-book reader (page 1 is the cover)
    "assets/editorial/gazette/2026-02/page-01.webp":
      "9bc628149772e59af984ee4b9b74d4f6b2f4a0bc3eef0e7a01e6953d115d715a",
    "assets/editorial/gazette/2026-02/page-02.webp":
      "2c5faa2749785e0c8f1f03e6e1e16a519b43be59200046f83fa128db520c9a2a",
    "assets/editorial/gazette/2026-02/page-03.webp":
      "29bf7abaf376dc0c61137420a911a73eaf21ecb916d3cd247f7518a504fa09f4",
    "assets/editorial/gazette/2026-02/page-04.webp":
      "d0cd53e6264554b233a1257d7d713e6c2d98a12807783e391847749412191222",
    "assets/editorial/gazette/2026-02/page-05.webp":
      "5ee3e7f040155aaf31677615c6819da5d02c6e3e3db58073cc4af002b98305d9",
    "assets/editorial/gazette/2026-02/page-06.webp":
      "36ecbc8c863ef49f746d6018bb0922af8ce27cf5cf12cd0822be103f8340df1b",
    "assets/editorial/gazette/2026-02/page-07.webp":
      "bbb75336b0016d6eb769f7c1df30f211c1c69f064cc9a8a2afd24e649f27d9ca",
    "assets/editorial/gazette/2026-02/page-08.webp":
      "85f8a72f77b7211b66ceb4359c5c5d26f1ef9b8f844b0360e0eb148178e24c5f",
    "assets/editorial/gazette/2026-02/page-09.webp":
      "f1c1af252acd87b0cd3255706ca690862e4d3f7dd4ef38da6a5d6ffb8b887e60",
    "assets/editorial/gazette/2026-02/page-10.webp":
      "b0d18718335d847d35d9dc9031d1d8b44ba10cf65077e8b34cf79588c7110295",
    "assets/editorial/gazette/2026-01/page-01.webp":
      "4d906e3ce9f96d74e0662d90bfbf6eb45fad179f8ac2ea28110145f8c4e4c66b",
    "assets/editorial/gazette/2026-01/page-02.webp":
      "3edc944d5d2ef9849522735ec424d00fd3f373a5a38aff5a4f30fc98423d0a67",
    "assets/editorial/gazette/2026-01/page-03.webp":
      "d200ea12ded42458d1ee49ceb8da6d5eb4ae3dea2abc7f2221f98f2fbd076064",
    "assets/editorial/gazette/2026-01/page-04.webp":
      "24344fac0495c8f9fe9653e70c9f32909b6a6527e666a0c1eb2e6c9024a1a90d",
    "assets/editorial/gazette/2026-01/page-05.webp":
      "c64897b6d819f84318325e7c41ee5a59c3fcf86d83493f423d589cc3283d7d2f",
    "assets/editorial/gazette/2026-01/page-06.webp":
      "46b21263bdc7acb38d41b8ce59c0ece2cb923d67ef283e39dc0bf61bf6a735b3",
    "assets/editorial/gazette/2026-03/page-01.webp":
      "0dfced561acab59407ad48d2d7cd420d5b7dbd22cbb9b2c74420c70602f95695",
    "assets/editorial/gazette/2026-03/page-02.webp":
      "6ef7573926c5b4099059e07658f88f7570a78d978269fed8668cb81ff53eaad9",
    "assets/editorial/gazette/2026-03/page-03.webp":
      "878364ece60145a392900163ac977d82e457cbcbabda9898651fab2c17bc7ddc",
    "assets/editorial/gazette/2026-03/page-04.webp":
      "75944495161f21acf9f9c2773619508d792880b2b1c18769506a49da84d1c6a0",
    "assets/editorial/gazette/2026-03/page-05.webp":
      "32eff27299ca2ff675e901ac0a8cb37d369b16cd9926a78d7d905da2121b3e6d",
    "assets/editorial/gazette/2026-03/page-06.webp":
      "177572891a5ba13607f54dc54a2b20ecbda8ba0703854a600bcb82384ae09668",
    "assets/editorial/gazette/2026-03/page-07.webp":
      "2ff5822a986381dfda39203e4adf00685155bd7c85167342d5c2069c923bcca2",
    "assets/editorial/gazette/2026-03/page-08.webp":
      "956bd3bdb3ccefae0be04f77c6d8423d2e20e28dda8062c86cfa544dbc6beb43",
    "assets/editorial/gazette/2026-03/page-09.webp":
      "eb64aa3ec504c855208432a6e336f1efcd9b9b505fedb16150781e94e9fcbad1",
    "assets/editorial/gazette/2025-09/page-01.webp":
      "aef2dc8f7950592ce995ecb0c9b181e15d68f3b7668fb3f5b3bfa67713cb2af6",
    "assets/editorial/gazette/2025-09/page-02.webp":
      "17debf15c0a7cd02af70a9cb0dad1ff6d5d77070d377621f55949fcec78209f2",
    "assets/editorial/gazette/2025-09/page-03.webp":
      "6bbeaa124829059e00ce39aafc2d04dab1c18a73b85f5a9afdbc85cb539319ee",
    "assets/editorial/gazette/2025-09/page-04.webp":
      "96b136645fb2372d5d1f931b5a855ed3ee721863d91bca8cb006a268ec53c7dc",
    "assets/editorial/gazette/2025-09/page-05.webp":
      "003a673b5a3d4b4f8327e0c0653931734c5414052de999da1917c0427260faf8",
    "assets/editorial/gazette/2025-09/page-06.webp":
      "d7f15e448f5ccced0dad1172b604eba3a422fb68ca73f8a910a658ef6456e2a7",
    "assets/editorial/gazette/2025-12/page-01.webp":
      "4d1f697b3024b80addef487977864186f61abf471e5834d6150e7bcc9b02d13a",
    "assets/editorial/gazette/2025-12/page-02.webp":
      "bb75b0e6ed8442610ee7204863e2ca98df5e2982aa549d4083b6a49e0a8282a0",
    "assets/editorial/gazette/2025-12/page-03.webp":
      "cfaceb4d15cefeb5098cf21159f85de378412561c71cb6199d6cdb24902a3d3f",
    "assets/editorial/gazette/2025-12/page-04.webp":
      "2aeacda46ca89b7f683666586ee8b7267050258e2afe9b77b6080dac7e0e8d3b",
    "assets/editorial/gazette/2025-12/page-05.webp":
      "e675aa4aa4c427c727dbf6136a4a35bdeca4a358a2f787e200bc2c80d5d5a350",
    "assets/editorial/gazette/2025-12/page-06.webp":
      "d77bc6142f9e02b6a45460f7e0cd3d549a468d546df8be9d135d64bebaa3d064",
    // Editorial: sample article photos (Unsplash License; credits in src/sections/editorial/data.ts)
    "assets/editorial/samples/chapter-roundup.webp":
      "fb6fd89ac2fd37354987c82df883c0af617c66aec03efa1e14d69215f8771796",
    "assets/editorial/samples/inline-cafe.webp":
      "a5f58ec0b4cb92b8409d87bf9999017af5cd3187a6efd0655dd8070fe8be002c",
    "assets/editorial/samples/inline-desk.webp":
      "41b698f2aeb80cca4bdf7d308e98f48c555965f95fdecfa0704ec71ff3fa2e73",
    "assets/editorial/samples/inline-notebook.webp":
      "520bd97b67d9ce87a3e0138ee363f551f1338363d1d4856b0ece26263e6229d3",
    "assets/editorial/samples/inline-pages.webp":
      "c73ec4d69606384e033337a832da502a9ce5a773f0eedabe223351d2eaaeef81",
    "assets/editorial/samples/first-hackathon-guide.webp":
      "423b52482ad82ee37f2bb602833d8a5f26f6dfa43ddd41af624a52604901b1f7",
    "assets/editorial/samples/learning-to-love-debugging.webp":
      "61e5adf1c30dd42b8140aab7ed989967f2eb9f71db6fc620535ec24aa8874571",
    "assets/editorial/samples/new-committee-members.webp":
      "9becf3e09f0bb4e9ae08ce79a083cb56a0e8cc77d01a16fa659a6e6638824ac8",
    "assets/editorial/samples/on-mentorship.webp":
      "e42c8e31fbf003d24a350a979ef5d4379c7ed0bea9ca21a1c13d1b1f8ae4ef72",
    "assets/editorial/samples/why-we-write.webp":
      "5ccbfe10eb8e0c6b16e920d56da5595a164b85cbc7432d3cb749a5164d87697f",
    "assets/pioneers/ada-lovelace.jpg":
      "29fc073ce78ba2e0697d18c65a33117ec682ce62d2ce3cf75385e9768dbcf2e6",
    "assets/pioneers/cutout/ada-lovelace-cutout.webp":
      "8b3df4e32134044d96ae547d5fb2e310cb76c0fdfb7d4aa5466f60dc0dc9da00",
    "assets/pioneers/cutout/fei-fei-li-cutout.webp":
      "a70407f23116d2be6b3abd639998edfcc52ccb23880ff6df43d36594c761a9dc",
    "assets/pioneers/cutout/grace-hopper-cutout.webp":
      "8951dc62e6f25435194b1bdfb6f1c650164fa18f68ca5ad2ed1fd17d0cfe1122",
    "assets/pioneers/cutout/katherine-johnson-cutout.webp":
      "b4cf39c4b163bf162919ab39b4f03c626fa410869c07c92d3be1b77e87f943cd",
    "assets/pioneers/cutout/margaret-hamilton-cutout.webp":
      "679621f9a118382114c622fbfbb29ad9c1a4d45fd3e5ce88b6c006318f802a55",
    "assets/pioneers/cutout/radia-perlman-cutout.webp":
      "e09216d67f651b3c6e21ffa5e966d785d57c7bf1a12dc5ac2246487974357e29",
    "assets/pioneers/fei-fei-li.jpg":
      "6c53b13a9147caf884ea019da1b1c72142e4b4795095aa00a67c8b01aa898fb7",
    "assets/pioneers/grace-hopper.jpg":
      "98ec27ea4c67d4400908769be4b308911a271b99d3e324966f8021fa2bb47727",
    "assets/pioneers/katherine-johnson.jpg":
      "e34b7cdb3bf305fc2e4681a86d48338908c3e19d00c930faa51e1c75c9c8dbd5",
    "assets/pioneers/margaret-hamilton.jpg":
      "d4ec25e423fcfd4b409e4380d172e1ca6dfa9ce6011627d08850655e2944fbac",
    "assets/pioneers/radia-perlman.jpg":
      "cd21d36ae93a1486331187aa13825c95682ba5d0b31f1b0e04fdd81470f9df43",
    "assets/pioneers/silhouette/ada-lovelace-silhouette.webp":
      "5acd4a2a236cb6392243af8d15c92885fb6950e3f9b630ce4547501c78031889",
    "assets/pioneers/silhouette/fei-fei-li-silhouette.webp":
      "2ee206cc88e8e7c50ca59fe889149b9beb82aa3ef2647e92754fc109512fb782",
    "assets/pioneers/silhouette/grace-hopper-silhouette.webp":
      "4e78762e4d7838a7edd0a755057f03738608e52fa8b99fcc00cd06de39e27159",
    "assets/pioneers/silhouette/katherine-johnson-silhouette.webp":
      "53cb952367a9b811cafa19d189a1b03a666d0a2d190dee53a1ee01445cc48a6c",
    "assets/pioneers/silhouette/margaret-hamilton-silhouette.webp":
      "85b1f3938316e88a8e008f98abac7269beae165d05091e9a39a5cb4a4787963e",
    "assets/pioneers/silhouette/radia-perlman-silhouette.webp":
      "2cd224c0977666ad99abc747e0005195134b6852df8cb1051c0fb722e6592443",
  };

  // Gated files from content ledger (verified absent across build artifacts & bundles)
  const GATED_FILENAMES = [
    // 7 Executive Student Officer Portraits (OFF-02 through OFF-08)
    "Ankitha -2024.jpeg",
    "Akshayalakshmi S -2024.jpg",
    "Oviasree Sampath -2024.jpg",
    "Ananya -2024.jpeg",
    "AnnMariaThomas -2024.jpeg",
    "GKavinRajan-2024.jpeg",
    "RethanyaP-2024.jpeg",

    // 12 Minor Student School Outreach Photographs (OUTR-04-C2, OUTR-05-C2)
    "csp1.jpeg",
    "csp2.jpeg",
    "csp3.jpeg",
    "csp4.jpeg",
    "csp5.jpeg",
    "csp6.jpeg",
    "cspfeb1.jpg",
    "cspfeb2.jpg",
    "cspfeb3.jpg",
    "cspfeb4.jpg",
    "cspfeb5.jpg",
    "cspfeb6.jpg",

    // 2 YŪGO'26 Winner Showcase Photographs (EVNT-01-C3)
    "yugo_winner1.jpeg",
    "yugo_winner2.jpeg",

    // 1 Signed Chapter Executive Roster PDF (DOCS-03)
    "SSN ACM-W Team.pdf",

    // 1 Physical Byte-Duplicate of csp2.jpeg
    "placeholder.jpeg",

    // Additional quarantined unverified/unlicensed media
    "PMirunalini.jpeg",
    "ACMctFinal.mov",
    "ACMctFinal.mp4",
  ];

  const projectRoot = process.cwd();
  const publicDir = path.resolve(projectRoot, "public");
  const publicAssetsDir = path.resolve(projectRoot, "public/assets");
  const nextDir = path.resolve(projectRoot, ".next");

  /**
   * Recursively collect all file paths under a directory.
   */
  function getAllFiles(dirPath: string): string[] {
    let files: string[] = [];
    if (!fs.existsSync(dirPath)) return files;
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        files = files.concat(getAllFiles(fullPath));
      } else {
        files.push(fullPath);
      }
    }
    return files;
  }

  it("enforces an exact allowlist and SHA-256 integrity across the entire public/ tree", () => {
    // Fail closed if expected directories are missing
    expect(
      fs.existsSync(publicDir),
      "SECURITY CHECK FAILED: public/ directory does not exist!"
    ).toBe(true);

    expect(
      fs.existsSync(publicAssetsDir),
      "SECURITY CHECK FAILED: public/assets directory does not exist!"
    ).toBe(true);

    const allPublicFiles = getAllFiles(publicDir);
    expect(allPublicFiles.length).toBeGreaterThan(0);

    const actualRelativePaths = allPublicFiles
      .map((filePath) => path.relative(publicDir, filePath).split(path.sep).join("/"))
      .sort();
    const expectedRelativePaths = Object.keys(APPROVED_PUBLIC_ASSETS).sort();

    // Reject both unexpected unapproved files and missing approved files
    expect(actualRelativePaths).toEqual(expectedRelativePaths);

    for (const filePath of allPublicFiles) {
      const relPath = path.relative(publicDir, filePath).split(path.sep).join("/");
      const actualSha256 = crypto
        .createHash("sha256")
        .update(fs.readFileSync(filePath))
        .digest("hex");

      expect(
        actualSha256,
        `INTEGRITY CHECK FAILED: Digest mismatch for approved asset "${relPath}"`
      ).toBe(APPROVED_PUBLIC_ASSETS[relPath]);
    }
  });

  it("verifies Next.js production build output exists and contains zero gated assets", () => {
    expect(
      fs.existsSync(nextDir),
      "SECURITY CHECK FAILED: .next/ directory does not exist! Run 'npm run build' before running gated asset verification."
    ).toBe(true);

    const allNextFiles = getAllFiles(nextDir);
    expect(allNextFiles.length).toBeGreaterThan(0);

    for (const filePath of allNextFiles) {
      const baseName = path.basename(filePath);
      for (const gated of GATED_FILENAMES) {
        expect(
          baseName.toLowerCase() === gated.toLowerCase(),
          `SECURITY VIOLATION: Gated asset "${gated}" leaked into .next output at "${filePath}"!`
        ).toBe(false);
      }
    }
  });

  it("scans Next.js manifests, bundles, and route output for embedded gated references", () => {
    expect(
      fs.existsSync(nextDir),
      "SECURITY CHECK FAILED: .next/ directory does not exist! Run 'npm run build' before running gated asset verification."
    ).toBe(true);

    const allNextFiles = getAllFiles(nextDir);
    // Explicitly scan text, JSON, manifest, and bundle formats emitted by Next.js
    const scannedExtensions = [
      ".html",
      ".js",
      ".mjs",
      ".cjs",
      ".css",
      ".json",
      ".txt",
      ".rsc",
    ];

    const textFiles = allNextFiles.filter((fp) =>
      scannedExtensions.some((ext) => fp.toLowerCase().endsWith(ext))
    );

    expect(textFiles.length).toBeGreaterThan(0);

    for (const filePath of textFiles) {
      const content = fs.readFileSync(filePath, "utf-8");
      for (const filename of GATED_FILENAMES) {
        const encoded = encodeURIComponent(filename);
        expect(
          content.includes(filename),
          `SECURITY VIOLATION: Reference to gated asset "${filename}" leaked into build artifact at "${filePath}"!`
        ).toBe(false);

        if (encoded !== filename) {
          expect(
            content.includes(encoded),
            `SECURITY VIOLATION: URL-encoded reference to gated asset "${encoded}" leaked into build artifact at "${filePath}"!`
          ).toBe(false);
        }
      }
    }
  });
});
