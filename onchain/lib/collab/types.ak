use cardano/address.{Address, Credential}

pub type CollabDatum {
  collaborators: List<Collaborator>,
  allocation_finalized: Bool,
}

pub type Collaborator {
  name: String,
  address: Address,
  allocation: Int,
}

pub type CollabRedeemer {
  CreateCollab { collab_output_index: Int }
  UpdateCollab { script_credential: Credential, collab_output_index: Int }
  PayToAll { collab_nft_reference_index: Int }
}
