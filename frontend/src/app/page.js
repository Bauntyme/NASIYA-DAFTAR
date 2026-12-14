import Navbar from '../components/Navbar';
import LandingShowcase from '../components/LandingShowcase';
import { getSessionToken, tryGetCurrentUser } from '../lib/serverApi';

export default async function HomePage() {
  const token = await getSessionToken();
  const user = await tryGetCurrentUser(token);

  return (
    <>
      <Navbar user={user} />
      <main className="flex-1 bg-white dark:bg-canvasDark">
        <LandingShowcase user={user} />
      </main>
    </>
  );
}
