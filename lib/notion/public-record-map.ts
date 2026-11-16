import { type } from 'arktype'
import type { ExtendedRecordMap } from 'notion-types'
import { getBlockValue, getPageProperty } from 'notion-utils'

export const relationQueryResult = type({ 'blockIds?': 'string[]' })

/**
 * Mutates a renderer record map to remove unpublished blocks and private user details.
 * @param publicPageId Requested canonical page ID whose public access was validated upstream.
 */
export function sanitizePublicRecordMap(recordMap: ExtendedRecordMap, publicPageId?: string) {
  for (const [id, box] of Object.entries(recordMap.notion_user)) {
    const user = getBlockValue(box)
    if (!user) continue
    recordMap.notion_user[id] = {
      role: box.role,
      value: {
        id: user.id,
        version: user.version,
        given_name: user.given_name,
        family_name: user.family_name,
        profile_photo: user.profile_photo,
        email: '',
        onboarding_completed: false,
        mobile_onboarding_completed: false,
      },
    }
  }

  const children = new Map<string, Set<string>>()
  const unpublished = new Set<string>()
  for (const [id, box] of Object.entries(recordMap.block)) {
    const block = getBlockValue(box)
    if (!block) continue
    const siblings = children.get(block.parent_id) ?? new Set<string>()
    siblings.add(id)
    children.set(block.parent_id, siblings)
    if (block.content) {
      const descendants = children.get(id) ?? new Set<string>()
      for (const childId of block.content) descendants.add(childId)
      children.set(id, descendants)
    }
    if (block.type === 'page' || block.type === 'collection_view_page') {
      const collection = getBlockValue(recordMap.collection[block.parent_id])
      const publicPropertyId = Object.entries(collection?.schema ?? {}).find(
        ([, property]) => property.name.toLowerCase() === 'public',
      )?.[0]
      // The SDK reads an absent checkbox value as false. Only explicit values hide a page.
      if (
        publicPropertyId &&
        block.properties &&
        publicPropertyId in block.properties &&
        getPageProperty<boolean | null>('Public', block, recordMap) === false
      )
        unpublished.add(id)
    }
  }

  for (const [id, box] of Object.entries(recordMap.collection)) {
    const collection = getBlockValue(box)
    if (!collection) continue
    const siblings = children.get(collection.parent_id) ?? new Set<string>()
    siblings.add(id)
    children.set(collection.parent_id, siblings)
  }

  // Independently shared routes stop ancestor removal at their requested root.
  // An explicitly unpublished root is already in the set and still removes its descendants.
  // Set iteration also visits newly added descendants, regardless of record order.
  for (const id of unpublished)
    for (const childId of children.get(id) ?? [])
      if (childId !== publicPageId) unpublished.add(childId)

  for (const id of unpublished) {
    delete recordMap.block[id]
    delete recordMap.signed_urls[id]
  }
  for (const box of Object.values(recordMap.block)) {
    const block = getBlockValue(box)
    if (block?.content) block.content = block.content.filter((id) => !unpublished.has(id))
  }

  for (const views of Object.values(recordMap.collection_query))
    for (const query of Object.values(views)) {
      // The SDK omits this named result from its query type.
      const uncategorized =
        'results:relation:uncategorized' in query
          ? relationQueryResult.assert(query['results:relation:uncategorized'])
          : undefined
      const results = [
        query,
        query.collection_group_results,
        ...(query.groupResults ?? []),
        ...Object.values(query.reducerResults ?? {}),
        uncategorized,
      ]
      for (const result of results)
        if (result?.blockIds) result.blockIds = result.blockIds.filter((id) => !unpublished.has(id))
      if (query.recordMap) sanitizePublicRecordMap(query.recordMap, publicPageId)
    }
}
