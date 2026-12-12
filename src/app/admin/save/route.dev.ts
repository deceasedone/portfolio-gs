import { saveList, savePictures, type Kind } from '../files';

/** Saves from the editor. Only answers this computer's own /admin page, so other websites can't post to it. */
export async function POST(req: Request) {
  const origin = req.headers.get('origin');
  if (!origin || !/^http:\/\/localhost(:\d+)?$/.test(origin) || new URL(origin).host !== req.headers.get('host')) {
    return Response.json({ error: 'Open the editor at localhost.' }, { status: 403 });
  }
  try {
    const form = await req.formData();
    const kind = String(form.get('kind')) as Kind;
    const items = form.get('items');
    return Response.json(items === null ? await savePictures(kind, String(form.get('id')), form) : await saveList(kind, JSON.parse(String(items))));
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : 'Something went wrong.' }, { status: 400 });
  }
}
