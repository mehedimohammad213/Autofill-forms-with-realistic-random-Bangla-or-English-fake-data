export function queryAllDeep<T extends Element>(selector: string, root: ParentNode = document): T[] {
  const results: T[] = [];

  const addMatches = (node: ParentNode) => {
    node.querySelectorAll<T>(selector).forEach((el) => results.push(el));
    node.querySelectorAll("*").forEach((el) => {
      if (el.shadowRoot) addMatches(el.shadowRoot);
    });
  };

  addMatches(root);
  return results;
}
