import streamlit as st
import streamlit.components.v1 as components
from pathlib import Path

st.set_page_config(
    page_title="Traffic-R1 Edge",
    page_icon="🚦",
    layout="wide",
    initial_sidebar_state="collapsed"
)

st.markdown("""
<style>
.stApp {
    background-color: #070B14;
}
.block-container {
    padding: 0;
    max-width: 100%;
}
header, footer, #MainMenu {
    visibility: hidden;
}
</style>
""", unsafe_allow_html=True)

path = Path(__file__).parent / "dist" / "index.html"

if path.exists():
    components.html(
        path.read_text(encoding="utf-8"),
        height=950,
        scrolling=True
    )
else:
    st.error("Prototype build not found.")