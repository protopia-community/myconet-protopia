import BlueprintPage from '../blueprint/page'
import BlueprintLayout from '../blueprint/layout'

/** About {community} (v4 menu): the Blueprint told as a page. Same page as /blueprint, which redirects here with the v4 look. */
export default async function AboutPage(props: { searchParams: Promise<{ step?: string }> }) {
  return <BlueprintLayout>{await BlueprintPage(props)}</BlueprintLayout>
}
