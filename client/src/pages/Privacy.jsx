import './Privacy.css'

// Replace this with a real address before launch.
const CONTACT_EMAIL = 'your-email@example.com'

function Privacy() {
  return (
    <main className="container privacy">
      <h1>Privacy Policy</h1>
      <p className="privacy__updated">Last updated: 20 December 2026</p>

      <p className="lead">
        We keep this simple: today, your photos stay on your own device.
      </p>

      <h2>What happens to your photos</h2>
      <p>
        When you add a photo, it is checked and shown inside your web browser.
        It is not uploaded to our servers or sent to anyone else. So that you do
        not lose your work if you refresh the page, the photo is also saved in
        your browser&apos;s storage on your device.
      </p>
      <p>Your saved photos are deleted when:</p>
      <ul>
        <li>you press Remove on a photo, or remove a room;</li>
        <li>you untick the agreement box on the photo page;</li>
        <li>you press Start over;</li>
        <li>you open the site again in a new browser tab; or</li>
        <li>you clear this site&apos;s data in your browser settings.</li>
      </ul>
      <p>
        If you close the tab and never come back, your saved photos stay on your
        device until you return to the site or clear your browser&apos;s site
        data. If you use a shared computer, press Start over when you finish.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Your choices</strong> (the services and rooms you pick, and
          your agreement) are kept in your browser while you use the site and
          are cleared when you close the tab. Your photos are kept as described
          above. We do not receive any of this.
        </li>
        <li>
          <strong>No account details.</strong> We do not ask for your name,
          email address or phone number.
        </li>
        <li>
          <strong>Standard technical data.</strong> Our hosting provider,
          Vercel, may record details such as your IP address and browser type
          when you load the site, to deliver it and keep it secure.
        </li>
        <li>
          <strong>Fonts.</strong> The site loads its font from Google Fonts, so
          your browser contacts Google when a page loads.
        </li>
      </ul>

      <h2>Cookies</h2>
      <p>
        We do not set cookies, and we do not use advertising or analytics
        trackers. The site uses your browser&apos;s own storage, described
        above, only to remember your progress.
      </p>

      <h2>Scores and prices are demos</h2>
      <p>
        The scores and prices you see are placeholders while we build our
        scoring guide. They are not based on your photos and are not quotes.
      </p>

      <h2>If this changes</h2>
      <p>
        When we start sending photos to our own server to be scored, we will
        update this policy first and ask for your agreement again. We will also
        ask separately before using any photos to train a scoring model. Photos
        of homes can show private things, so we suggest keeping faces,
        documents and valuables out of your photos.
      </p>

      <h2>Your rights and contact</h2>
      <p>
        You can ask us what information we hold about you, ask us to correct it,
        or ask us to delete it. Contact us at{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. If you are not
        happy with our response, you can contact the Office of the Australian
        Information Commissioner at{' '}
        <a href="https://www.oaic.gov.au" target="_blank" rel="noopener noreferrer">
          oaic.gov.au
        </a>
        .
      </p>
    </main>
  )
}

export default Privacy