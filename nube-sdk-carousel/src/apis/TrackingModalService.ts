import { isMockEnabled } from "../debug/debugOverrides";
import { isForcedMockSection, mockModalBlockResponse } from "../mocks/modalBlockMock";
import { apiClient } from "./apiClient";

export interface IModalBlockResponse {
  Type: string;
  Section: string;
  Title: string;
  Block1: string;
  Block2: string;
  ShowOnce: string;
  Expiration: string;
  AvailableFrom: string;
  AvailableTo: string;
}

export async function fetchModalBlock(
  sectionId: string,
  storeId: string
): Promise<IModalBlockResponse[]> {
  console.log("Tipo de pagina: ", sectionId);

  const section = (sectionId ?? "").toUpperCase();
  if (isForcedMockSection(section) || isMockEnabled()) {
    const block = mockModalBlockResponse[section];
    if (block) {
      return [block];
    }
  }

  return fetchModalBlockFromApi(sectionId, storeId);
}

async function fetchModalBlockFromApi(
  sectionId: string,
  storeId: string
): Promise<IModalBlockResponse[]> {
  try {
    const data = await apiClient.get<IModalBlockResponse[]>(
      `/modal/block/public?sectionid=${encodeURIComponent(sectionId)}&store_id=${storeId}`
    );

    console.log("Response de BLOCK: ", data);

    return data;
  } catch (error) {
    console.error("[BrainDW] Error fetching modal block:", error);
    return [];
  }
}
