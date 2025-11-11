import os
from dotenv import load_dotenv
from google import genai

# Load env (expects GEMINI_API_KEY or GOOGLE_API_KEY)
load_dotenv()

API_KEY = os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise RuntimeError("Please set GOOGLE_API_KEY or GEMINI_API_KEY in your local environment.")

client = genai.Client(api_key=API_KEY)


def create_file_search_store(display_name: str) -> str:
    """
    Create a File Search store and return its name.

    Example returned value:
      fileSearchStores/agentversitygeminifilesearc-xxxxxxx
    """
    store = client.file_search_stores.create(
        config={"display_name": display_name}
    )
    print(f"Created File Search store: {store.name}")
    return store.name


if __name__ == "__main__":
    # Run this ONCE to create a fresh store
    store_display_name = "agentversity-gemini-file-search-demo"
    store_name = create_file_search_store(store_display_name)

    print("\nStore is ready.")
    print("Use this value in your .env as FILE_SEARCH_STORE_NAME:")
    print(store_name)
