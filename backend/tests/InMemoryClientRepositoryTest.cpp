#include "crm/repository/InMemoryClientRepository.hpp"

#include <cassert>
#include <stdexcept>

using namespace std;

int main()
{
    crm::InMemoryClientRepository repository;
    crm::Client client("client-1", "Comercio Norte", "seller-1");

    repository.add(client);
    assert(repository.size() == 1);
    assert(repository.findAll().size() == 1);

    const auto storedClient = repository.findById("client-1");
    assert(storedClient.has_value());
    assert(storedClient->name() == "Comercio Norte");
    assert(!repository.findById("missing-client").has_value());

    client.setName("Comercio Norte Actualizado");
    repository.update(client);
    assert(repository.findById("client-1")->name() == "Comercio Norte Actualizado");

    bool duplicateRejected = false;
    try {
        repository.add(client);
    } catch (const invalid_argument&) {
        duplicateRejected = true;
    }
    assert(duplicateRejected);

    const crm::Client missingClient("client-2", "Cliente inexistente", "seller-1");
    bool missingUpdateRejected = false;
    try {
        repository.update(missingClient);
    } catch (const out_of_range&) {
        missingUpdateRejected = true;
    }
    assert(missingUpdateRejected);

    assert(repository.remove("client-1"));
    assert(!repository.remove("client-1"));
    assert(repository.size() == 0);

    return 0;
}
