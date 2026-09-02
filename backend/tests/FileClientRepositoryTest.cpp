#include "crm/repository/FileClientRepository.hpp"

#include <cassert>
#include <filesystem>

using namespace std;

int main()
{
    const filesystem::path filePath = filesystem::temp_directory_path()
        / "crm_file_repository_test.db";
    filesystem::remove(filePath);

    {
        crm::FileClientRepository repository(filePath);
        crm::Client client("client-1", "Comercio Norte", "seller-1");
        client.setEmail("contacto@comercio.com");
        client.setNeeds("Equipos con \"garantia\"");
        repository.add(client);
        assert(repository.size() == 1);
    }

    {
        crm::FileClientRepository repository(filePath);
        const auto client = repository.findById("client-1");
        assert(client.has_value());
        assert(client->name() == "Comercio Norte");
        assert(client->needs() == "Equipos con \"garantia\"");

        assert(repository.remove("client-1"));
    }

    {
        const crm::FileClientRepository repository(filePath);
        assert(repository.size() == 0);
    }

    filesystem::remove(filePath);
    return 0;
}
